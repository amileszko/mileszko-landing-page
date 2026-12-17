import {
  ADMIN_CONFIG_PATH,
  ADMIN_MESSAGE_PATH,
  ADMIN_MESSAGE_REPLY_PATH,
  ADMIN_MESSAGES_PATH,
  MAILBOX_INDEX_NAME,
} from "@mileszko-landing-page/inbox";
import { Duration, Stack, Validations } from "aws-cdk-lib";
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
  FeaturePlan,
  Mfa,
  OAuthScope,
  UserPool,
  UserPoolClient,
  UserPoolDomain,
} from "aws-cdk-lib/aws-cognito";
import { type Table } from "aws-cdk-lib/aws-dynamodb";
import { Effect, PolicyStatement } from "aws-cdk-lib/aws-iam";
import {
  Architecture,
  type Code,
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
    code: Code
    configurationSet: ConfigurationSet
    contactMessagesAttachmentsBucket: IBucket
    contactMessagesTable: Table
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
      featurePlan: FeaturePlan.ESSENTIALS,
      mfa: Mfa.OPTIONAL,
      mfaSecondFactor: {
        otp: true,
        sms: false,
      },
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
      code: props.code,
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

  adminInboxHandler.addToRolePolicy(new PolicyStatement({
    actions: [
      "s3:DeleteObject",
      "s3:GetObject",
    ],
    resources: [
      props.storage.inboundEmailBucket.arnForObjects("*"),
      props.contactMessagesAttachmentsBucket.arnForObjects("*"),
    ],
  }));
  adminInboxHandler.addToRolePolicy(new PolicyStatement({
    actions: [
      "dynamodb:DeleteItem",
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:Query",
    ],
    resources: [
      props.storage.inboundEmailsTable.tableArn,
      `${props.storage.inboundEmailsTable.tableArn}/index/${MAILBOX_INDEX_NAME}`,
    ],
  }));
  adminInboxHandler.addToRolePolicy(new PolicyStatement({
    actions: ["dynamodb:DeleteItem"],
    resources: [props.contactMessagesTable.tableArn],
  }));
  adminInboxHandler.addToRolePolicy(new PolicyStatement({
    actions: ["kms:Decrypt"],
    resources: [props.storage.encryptionKey.keyArn],
  }));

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

    const accessLogGroup = new LogGroup(
      scope,
      "AdminInboxAccessLogGroup",
      { retention: RetentionDays.THREE_MONTHS },
    );

    defaultStage.accessLogSettings = {
      destinationArn: accessLogGroup.logGroupArn,
      format: JSON.stringify({
        requestId: "$context.requestId",
        routeKey: "$context.routeKey",
        status: "$context.status",
      }),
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

  Validations.of(api)
    .acknowledge({
      id: "AwsSolutions-APIG4",
      reason:
        "Only /admin/config is intentionally public; every message route is protected by the Cognito JWT authorizer.",
    });
  Validations.of(userPool)
    .acknowledge({
      id: "AwsSolutions-COG2",
      reason:
        "TOTP MFA is optional during migration so the existing admin is not locked out; it can be enrolled on next login.",
    });
  Validations.of(userPool)
    .acknowledge({
      id: "AwsSolutions-COG8",
      reason:
        "Single-admin private inbox stays on the Cognito Essentials free tier; threat protection (Plus tier) is intentionally omitted in favor of strong passwords, TOTP MFA, disabled self-sign-up, and API throttling.",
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
