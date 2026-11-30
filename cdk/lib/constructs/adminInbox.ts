import { Duration, Stack } from "aws-cdk-lib";
import { type DockerImage } from "aws-cdk-lib";
import {
  ApiMapping,
  type CfnStage,
  CorsHttpMethod,
  HttpApi,
  DomainName as HttpApiDomainName,
  HttpMethod,
} from "aws-cdk-lib/aws-apigatewayv2";
import { HttpJwtAuthorizer } from "aws-cdk-lib/aws-apigatewayv2-authorizers";
import {
  HttpLambdaIntegration,
} from "aws-cdk-lib/aws-apigatewayv2-integrations";
import {
  Certificate,
  CertificateValidation,
} from "aws-cdk-lib/aws-certificatemanager";
import {
  OAuthScope,
  UserPool,
  UserPoolClient,
  UserPoolDomain,
} from "aws-cdk-lib/aws-cognito";
import { type Table } from "aws-cdk-lib/aws-dynamodb";
import { Effect, PolicyStatement } from "aws-cdk-lib/aws-iam";
import {
  Architecture,
  AssetCode,
  Function,
  Runtime,
} from "aws-cdk-lib/aws-lambda";
import { LogGroup, RetentionDays } from "aws-cdk-lib/aws-logs";
import {
  ARecord,
  type IHostedZone,
  RecordTarget,
} from "aws-cdk-lib/aws-route53";
import { ApiGatewayv2DomainProperties } from "aws-cdk-lib/aws-route53-targets";
import { type IBucket } from "aws-cdk-lib/aws-s3";
import { type ConfigurationSet } from "aws-cdk-lib/aws-ses";
import { type Construct } from "constructs";

import {
  ADMIN_INBOX_MEMORY_MB,
  ADMIN_INBOX_TIMEOUT_SECONDS,
} from "../constants/lambda";
import {
  ADMIN_CONFIG_PATH,
  ADMIN_MESSAGE_PATH,
  ADMIN_MESSAGE_REPLY_PATH,
  ADMIN_MESSAGES_PATH,
} from "../constants/routes";
import {
  ADMIN_API_THROTTLE_BURST_LIMIT,
  ADMIN_API_THROTTLE_RATE_LIMIT,
  ADMIN_CORS_MAX_AGE_HOURS,
  ADMIN_PASSWORD_MIN_LENGTH,
} from "../constants/security";
import { type createInboundEmailStorage } from "./inboundEmailStorage";

const createAdminInbox = (
  scope: Construct,
  props: {
    adminApiDomainName: string
    adminInboxReplyEmail: string
    adminUserPoolDomainPrefix: string
    adminUserPoolName: string
    adminWebsiteDomainName: string
    configurationSet: ConfigurationSet
    contactMessagesAttachmentsBucket: IBucket
    contactMessagesTable: Table
    dockerImage: DockerImage
    domain: string
    fromName: string
    hostedZone: IHostedZone
    storage: ReturnType<typeof createInboundEmailStorage>
  },
) => {
  const stack = Stack.of(scope);
  const userPool = new UserPool(
    scope,
    "AdminUserPool",
    {
      autoVerify: { email: true },
      deletionProtection: true,
      passwordPolicy: {
        minLength: ADMIN_PASSWORD_MIN_LENGTH,
        requireDigits: true,
        requireLowercase: true,
        requireSymbols: true,
        requireUppercase: true,
      },
      selfSignUpEnabled: false,
      signInAliases: { email: true },
      userPoolName: props.adminUserPoolName,
    },
  );

  const userPoolDomain = new UserPoolDomain(
    scope,
    "AdminUserPoolDomain",
    {
      cognitoDomain: { domainPrefix: props.adminUserPoolDomainPrefix },
      userPool,
    },
  );

  const adminRedirectUri = `https://${props.adminWebsiteDomainName}/`;

  const userPoolClient = new UserPoolClient(
    scope,
    "AdminUserPoolClient",
    {
      generateSecret: false,
      oAuth: {
        callbackUrls: [adminRedirectUri],
        flows: { authorizationCodeGrant: true },
        logoutUrls: [adminRedirectUri],
        scopes: [
          OAuthScope.OPENID,
          OAuthScope.EMAIL,
        ],
      },
      userPool,
    },
  );

  const logGroup = new LogGroup(
    scope,
    "AdminInboxHandlerLogGroup",
    { retention: RetentionDays.THREE_MONTHS },
  );

  const adminInboxHandler = new Function(
    scope,
    "AdminInboxHandler",
    {
      architecture: Architecture.ARM_64,
      code: new AssetCode(props.dockerImage.cp("/output/adminInboxHandler/.")),
      environment: {
        ADMIN_CORS_ORIGIN: `https://${props.adminWebsiteDomainName}`,
        ADMIN_REDIRECT_URI: adminRedirectUri,
        COGNITO_CLIENT_ID: userPoolClient.userPoolClientId,
        COGNITO_DOMAIN: userPoolDomain.baseUrl(),
        CONTACT_MESSAGES_TABLE_NAME: props.contactMessagesTable.tableName,
        INBOUND_EMAIL_BUCKET_NAME: props.storage.inboundEmailBucket.bucketName,
        INBOUND_EMAIL_TABLE_NAME: props.storage.inboundEmailsTable.tableName,
        MAIL_DOMAIN: props.domain,
        MAIL_FROM_EMAIL: props.adminInboxReplyEmail,
        MAIL_FROM_NAME: props.fromName,
        SES_CONFIGURATION_SET_NAME: props.configurationSet.configurationSetName,
      },
      handler: "index.handler",
      logGroup,
      memorySize: ADMIN_INBOX_MEMORY_MB,
      runtime: Runtime.NODEJS_26_X,
      timeout: Duration.seconds(ADMIN_INBOX_TIMEOUT_SECONDS),
    },
  );

  props.storage.inboundEmailBucket.grantReadWrite(adminInboxHandler);
  props.storage.inboundEmailsTable.grantReadWriteData(adminInboxHandler);
  props.storage.encryptionKey.grantDecrypt(adminInboxHandler);
  props.contactMessagesAttachmentsBucket.grantReadWrite(adminInboxHandler);
  props.contactMessagesTable.grantReadWriteData(adminInboxHandler);

  const sesIdentityArn =
    `arn:aws:ses:${stack.region}:${stack.account}:identity/${props.domain}`;
  const sesConfigurationSetArn = stack.formatArn({
    resource: "configuration-set",
    resourceName: props.configurationSet.configurationSetName,
    service: "ses",
  });

  adminInboxHandler.addToRolePolicy(new PolicyStatement({
    actions: [
      "ses:SendEmail",
      "ses:SendRawEmail",
    ],
    effect: Effect.ALLOW,
    resources: [
      sesIdentityArn,
      sesConfigurationSetArn,
    ],
  }));

  const integration = new HttpLambdaIntegration(
    "AdminInboxIntegration",
    adminInboxHandler,
  );
  const authorizer = new HttpJwtAuthorizer(
    "AdminInboxAuthorizer",
    userPool.userPoolProviderUrl,
    { jwtAudience: [userPoolClient.userPoolClientId] },
  );

  const api = new HttpApi(
    scope,
    "AdminInboxApi",
    {
      corsPreflight: {
        allowHeaders: [
          "authorization",
          "content-type",
        ],
        allowMethods: [
          CorsHttpMethod.GET,
          CorsHttpMethod.POST,
          CorsHttpMethod.DELETE,
          CorsHttpMethod.OPTIONS,
        ],
        allowOrigins: [`https://${props.adminWebsiteDomainName}`],
        maxAge: Duration.hours(ADMIN_CORS_MAX_AGE_HOURS),
      },
    },
  );

  if (api.defaultStage) {
    const defaultStage = api.defaultStage.node.defaultChild as CfnStage;
    defaultStage.defaultRouteSettings = {
      throttlingBurstLimit: ADMIN_API_THROTTLE_BURST_LIMIT,
      throttlingRateLimit: ADMIN_API_THROTTLE_RATE_LIMIT,
    };
  }

  api.addRoutes({
    integration,
    methods: [HttpMethod.GET],
    path: ADMIN_CONFIG_PATH,
  });
  api.addRoutes({
    authorizer,
    integration,
    methods: [HttpMethod.GET],
    path: ADMIN_MESSAGES_PATH,
  });
  api.addRoutes({
    authorizer,
    integration,
    methods: [
      HttpMethod.GET,
      HttpMethod.DELETE,
    ],
    path: ADMIN_MESSAGE_PATH,
  });
  api.addRoutes({
    authorizer,
    integration,
    methods: [HttpMethod.POST],
    path: ADMIN_MESSAGE_REPLY_PATH,
  });

  const certificate = new Certificate(
    scope,
    "AdminApiCertificate",
    {
      domainName: props.adminApiDomainName,
      validation: CertificateValidation.fromDns(props.hostedZone),
    },
  );

  const apiDomain = new HttpApiDomainName(
    scope,
    "AdminApiDomain",
    {
      certificate,
      domainName: props.adminApiDomainName,
    },
  );

  new ApiMapping(
    scope,
    "AdminApiMapping",
    {
      api,
      domainName: apiDomain,
    },
  );

  new ARecord(
    scope,
    "AdminApiAliasRecord",
    {
      recordName: `${props.adminApiDomainName}.`,
      target: RecordTarget.fromAlias(
        new ApiGatewayv2DomainProperties(
          apiDomain.regionalDomainName,
          apiDomain.regionalHostedZoneId,
        ),
      ),
      zone: props.hostedZone,
    },
  );

  return { adminInboxHandler };
};

export { createAdminInbox };
