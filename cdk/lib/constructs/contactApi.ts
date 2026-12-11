import {
  CONTACT_MESSAGES_PATH,
  VALIDATION_ERROR_PREFIX,
  VALIDATION_ERROR_PREFIX_LENGTH,
} from "@mileszko-landing-page/contracts";
import { Stack, Validations } from "aws-cdk-lib";
import {
  AccessLogFormat,
  ApiDefinition,
  BasePathMapping,
  Cors,
  DomainName,
  GatewayResponse,
  LogGroupLogDestination,
  MethodLoggingLevel,
  ResponseType,
  SpecRestApi,
} from "aws-cdk-lib/aws-apigateway";
import {
  Certificate,
  CertificateValidation,
} from "aws-cdk-lib/aws-certificatemanager";
import { ServicePrincipal } from "aws-cdk-lib/aws-iam";
import { type Function } from "aws-cdk-lib/aws-lambda";
import { LogGroup, RetentionDays } from "aws-cdk-lib/aws-logs";
import {
  ARecord,
  type IHostedZone,
  RecordTarget,
} from "aws-cdk-lib/aws-route53";
import { ApiGatewayDomain } from "aws-cdk-lib/aws-route53-targets";
import { type Construct } from "constructs";
import { type OpenAPIObject } from "openapi3-ts/oas30";

import {
  CACHE_CONTROL_NO_STORE,
  CONTACT_API_PERMISSIONS_POLICY,
  REFERRER_POLICY,
  X_CONTENT_TYPE_OPTIONS,
  X_FRAME_OPTIONS,
} from "../constants/headers";
import {
  CONTACT_API_THROTTLE_BURST_LIMIT,
  CONTACT_API_THROTTLE_RATE_LIMIT,
  HSTS_MAX_AGE_SECONDS,
} from "../constants/security";

const createContactApi = (
  scope: Construct,
  props: {
    apiDefinition: OpenAPIObject
    apiDomainName: string
    contactMessageHandler: Function
    hostedZone: IHostedZone
    stageName: string
    websiteDomainName: string
  },
) => {
  const stack = Stack.of(scope);
  const apiDefinition = structuredClone(props.apiDefinition);

  apiDefinition["x-amazon-apigateway-binary-media-types"] = ["multipart/form-data"];

  const apiResponseParameters = {
    "method.response.header.Access-Control-Allow-Headers": `'${Cors.DEFAULT_HEADERS.join(",")}'`,
    "method.response.header.Access-Control-Allow-Methods": "'POST,OPTIONS'",
    "method.response.header.Access-Control-Allow-Origin": `'https://${props.websiteDomainName}'`,
    "method.response.header.Cache-Control": `'${CACHE_CONTROL_NO_STORE}'`,
    "method.response.header.Permissions-Policy": `'${CONTACT_API_PERMISSIONS_POLICY}'`,
    "method.response.header.Referrer-Policy": `'${REFERRER_POLICY}'`,
    "method.response.header.Strict-Transport-Security":
      `'max-age=${HSTS_MAX_AGE_SECONDS}'`,
    "method.response.header.Vary": "'Origin'",
    "method.response.header.X-Content-Type-Options": `'${X_CONTENT_TYPE_OPTIONS}'`,
    "method.response.header.X-Frame-Options": `'${X_FRAME_OPTIONS}'`,
  };

  const contactMessagesPath = apiDefinition.paths[CONTACT_MESSAGES_PATH];

  if (contactMessagesPath.post) {
    contactMessagesPath.post["x-amazon-apigateway-integration"] = {
      contentHandling: "CONVERT_TO_TEXT",
      httpMethod: "POST",
      passthroughBehavior: "never",
      requestTemplates: {
        "multipart/form-data": `#set($allParams = $input.params())
#set($headers = $allParams.get("header"))
#set($contentType = "application/octet-stream")
#foreach($headerName in $headers.keySet())
  #if($headerName.toLowerCase() == "content-type")
    #set($contentType = $headers.get($headerName))
    #break
  #end
#end
{
  "body": "$input.body",
  "contentType": "$util.escapeJavaScript($contentType)",
  "requestId": "$context.requestId"
}`,
      },
      responses: {
        "": {
          responseParameters: apiResponseParameters,
          statusCode: "200",
        },
        [`${VALIDATION_ERROR_PREFIX}.*`]: {
          responseParameters: apiResponseParameters,
          responseTemplates: {
            "application/json": `#set($message = $input.path('$.errorMessage'))$message.substring(${VALIDATION_ERROR_PREFIX_LENGTH})`,
          },
          statusCode: "400",
        },
        "Internal error.*": {
          responseParameters: apiResponseParameters,
          responseTemplates: {
            "application/json": `{
                "code": "INTERNAL_ERROR",
                "message": "Internal error.",
                "requestId": "$context.requestId"
              }`,
          },
          statusCode: "500",
        },
      },
      type: "aws",
      uri: `arn:aws:apigateway:${stack.region}:lambda:path/2015-03-31/functions/${props.contactMessageHandler.functionArn}/invocations`,
    };
  }
  else {
    throw new Error("Contact messages path not found.");
  }

  if (contactMessagesPath.options) {
    contactMessagesPath.options["x-amazon-apigateway-integration"] = {
      httpMethod: "OPTIONS",
      requestTemplates: { "application/json": "{ statusCode: 200 }" },
      responses: {
        "": {
          responseParameters: apiResponseParameters,
          statusCode: "204",
        },
      },
      type: "mock",
    };
  }
  else {
    throw new Error("Contact messages path options not found.");
  }

  const accessLogGroup = new LogGroup(
    scope,
    "ContactApiAccessLogGroup",
    { retention: RetentionDays.THREE_MONTHS },
  );

  const api = new SpecRestApi(
    scope,
    "Api",
    {
      apiDefinition: ApiDefinition.fromInline(apiDefinition),
      deploy: true,
      deployOptions: {
        accessLogDestination: new LogGroupLogDestination(accessLogGroup),
        accessLogFormat: AccessLogFormat.jsonWithStandardFields(),
        dataTraceEnabled: false,
        loggingLevel: MethodLoggingLevel.INFO,
        metricsEnabled: true,
        stageName: props.stageName,
        throttlingBurstLimit: CONTACT_API_THROTTLE_BURST_LIMIT,
        throttlingRateLimit: CONTACT_API_THROTTLE_RATE_LIMIT,
      },
      disableExecuteApiEndpoint: true,
    },
  );

  for (const [id, type] of [
    ["Default4xxGatewayResponse", ResponseType.DEFAULT_4XX],
    ["Default5xxGatewayResponse", ResponseType.DEFAULT_5XX],
  ] as const) {
    new GatewayResponse(
      scope,
      id,
      {
        responseHeaders: {
          "Access-Control-Allow-Headers": `'${Cors.DEFAULT_HEADERS.join(",")}'`,
          "Access-Control-Allow-Methods": "'POST,OPTIONS'",
          "Access-Control-Allow-Origin": `'https://${props.websiteDomainName}'`,
          "Cache-Control": `'${CACHE_CONTROL_NO_STORE}'`,
          "Vary": "'Origin'",
        },
        restApi: api,
        type,
      },
    );
  }

  props.contactMessageHandler.addPermission(
    "InvokeUrl",
    {
      principal: new ServicePrincipal("apigateway.amazonaws.com"),
      scope: api,
      sourceArn: api.arnForExecuteApi(
        "POST",
        CONTACT_MESSAGES_PATH,
      ),
    },
  );

  Validations.of(api)
    .acknowledge({
      id: "CloudFormation-Validate::W3660",
      reason:
        "The gateway responses intentionally customize the API body; they are owned by this stack and cannot outlive it.",
    });
  Validations.of(api)
    .acknowledge({
      id: "AwsSolutions-APIG2",
      reason:
        "Bodies are validated by the Lambda Zod schema; API Gateway model validation would duplicate the multipart parser.",
    });
  Validations.of(api)
    .acknowledge({
      id: "AwsSolutions-APIG3",
      reason:
        "AWS WAF is not attached to this rate-limited public endpoint; abuse is controlled by API throttling and Lambda validation.",
    });
  Validations.of(api)
    .acknowledge({
      id: "AwsSolutions-APIG4",
      reason:
        "The contact endpoint is intentionally public; admin routes use a Cognito JWT authorizer on a separate HTTP API.",
    });
  Validations.of(api)
    .acknowledge({
      id: "AwsSolutions-IAM4",
      reason:
        "The API Gateway CloudWatch logging role uses the AWS-managed push-to-logs policy.",
    });

  const certificate = new Certificate(
    scope,
    "Certificate",
    {
      domainName: props.apiDomainName,
      validation: CertificateValidation.fromDns(props.hostedZone),
    },
  );

  const apiDomain = new DomainName(
    scope,
    "ApiDomainName",
    {
      certificate,
      domainName: props.apiDomainName,
    },
  );

  new BasePathMapping(
    scope,
    "ApiBasePathMapping",
    {
      domainName: apiDomain,
      restApi: api,
    },
  );

  new ARecord(
    scope,
    "AliasRecord",
    {
      recordName: props.apiDomainName + ".",
      target: RecordTarget.fromAlias(new ApiGatewayDomain(apiDomain)),
      zone: props.hostedZone,
    },
  );

  return api;
};

export { createContactApi };
