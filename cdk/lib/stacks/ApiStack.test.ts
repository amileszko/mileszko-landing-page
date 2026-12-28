import {
  CONTACT_MESSAGES_PATH,
  VALIDATION_ERROR_PREFIX,
} from "@mileszko-landing-page/contact";
import { Template } from "aws-cdk-lib/assertions";
import { describe, expect, it } from "vitest";

import {
  createApiStack,
  createPublicInfrastructure,
  createTestApp,
} from "../testing/stackFixtures";

interface CloudFormationResource {
  Properties: Record<string, unknown>
  Type: string
}

interface IamStatement {
  Action?: string | string[]
  Condition?: unknown
  Effect?: string
  Principal?: unknown
  Resource?: unknown
}

interface LambdaProperties {
  Architectures?: string[]
  Environment?: { Variables?: Record<string, string> }
  MemorySize?: number
  Role?: { "Fn::GetAtt"?: [string, string] }
  Runtime?: string
  Timeout?: number
}

interface RestApiProperties {
  Body: {
    "paths": Record<string, Record<string, unknown>>
    "x-amazon-apigateway-binary-media-types"?: string[]
  }
}

interface TemplateJson {
  Resources: Record<string, CloudFormationResource>
}

const LAMBDA_ALARM_PATTERN = new RegExp(
  [
    "^(?:ContactHandler|AdminInboxHandler",
    "|ContactMessageDeliveredEmailHandler",
    "|ContactMessageNotificationEmailHandler",
    "|InboundEmailProcessor)",
    "(?:Errors|Throttles)Alarm",
  ].join(""),
  "u",
);

const renderTemplate = (stack: ReturnType<typeof createApiStack>) =>
  Template.fromStack(stack)
    .toJSON() as unknown as TemplateJson;

const resourcesOfType = (
  template: TemplateJson,
  type: string,
): [string, CloudFormationResource][] =>
  Object.entries(template.Resources)
    .filter(([, resource]) => resource.Type === type);

const lambdaResources = (
  template: TemplateJson,
): [string, LambdaProperties][] =>
  resourcesOfType(
    template,
    "AWS::Lambda::Function",
  )
    .map(([id, resource]) => [
      id,
      resource.Properties as unknown as LambdaProperties,
    ]);

const functionWithEnvironment = (
  template: TemplateJson,
  variable: string,
): LambdaProperties | undefined =>
  lambdaResources(template)
    .find(([, properties]) =>
      properties.Environment?.Variables?.[variable] !== undefined)?.[1];

describe(
  "ApiStack",
  () => {
    const app = createTestApp();
    const infrastructure = createPublicInfrastructure(app);
    const template = renderTemplate(createApiStack(
      app,
      infrastructure.hostedZone,
    ));

    it(
      "ships five ARM64 Node.js 26 Lambda handlers",
      () => {
        const functions = lambdaResources(template)
          .filter(([, properties]) => properties.Runtime === "nodejs26.x");

        expect(functions)
          .toHaveLength(5);

        for (const [, properties] of functions) {
          expect(properties.Architectures)
            .toEqual(["arm64"]);
        }
      },
    );

    it(
      "wires the contact handler environment, memory and timeout",
      () => {
        const handler = functionWithEnvironment(
          template,
          "CONTACT_EMAIL",
        );

        expect(handler?.MemorySize)
          .toBe(512);
        expect(handler?.Timeout)
          .toBe(30);

        const variables = handler?.Environment?.Variables;

        for (const name of [
          "INBOUND_EMAIL_TABLE_NAME",
          "S3_BUCKET_NAME",
          "SNS_TOPIC_ARN",
        ]) {
          expect(variables)
            .toHaveProperty(name);
        }

        expect(variables?.WEBSITE_URL)
          .toBe("https://mileszko.pl");

        const deliveredHandler = functionWithEnvironment(
          template,
          "SES_SENDER_EMAIL",
        );
        const notificationHandler = functionWithEnvironment(
          template,
          "SES_RECIPIENT_EMAIL",
        );

        expect(deliveredHandler?.MemorySize)
          .toBe(256);
        expect(notificationHandler?.MemorySize)
          .toBe(256);
      },
    );

    it(
      "wires the admin handler memory, timeout and Cognito config",
      () => {
        const handler = functionWithEnvironment(
          template,
          "COGNITO_CLIENT_ID",
        );

        expect(handler?.MemorySize)
          .toBe(512);
        expect(handler?.Timeout)
          .toBe(30);
        expect(handler?.Environment?.Variables)
          .toMatchObject({
            ADMIN_CORS_ORIGIN: "https://admin.mileszko.pl",
            MAIL_DOMAIN: "b2b.mileszko.pl",
          });
      },
    );

    it(
      "wires the inbound processor memory and timeout",
      () => {
        const handler = functionWithEnvironment(
          template,
          "INBOUND_EMAIL_BUCKET_NAME",
        );

        expect(handler?.MemorySize)
          .toBe(512);
        expect(handler?.Timeout)
          .toBe(60);
      },
    );

    it(
      "publishes the contact API OpenAPI contract with VTL error mapping",
      () => {
        const [restApi] = resourcesOfType(
          template,
          "AWS::ApiGateway::RestApi",
        );
        const body = (restApi[1].Properties as unknown as RestApiProperties)
          .Body;
        const post = body.paths[CONTACT_MESSAGES_PATH].post as {
          "x-amazon-apigateway-integration": {
            requestTemplates: Record<string, string>
            responses: Record<string, {
              responseTemplates?: Record<string, string>
              statusCode: string
            }>
          }
        };

        expect(body["x-amazon-apigateway-binary-media-types"])
          .toEqual(["multipart/form-data"]);
        expect(post["x-amazon-apigateway-integration"].requestTemplates)
          .toHaveProperty("multipart/form-data");
        expect(post["x-amazon-apigateway-integration"].requestTemplates[
          "multipart/form-data"
        ])
          .toContain("contentType");
        expect(post["x-amazon-apigateway-integration"].responses[""].statusCode)
          .toBe("200");

        const validationResponse = post["x-amazon-apigateway-integration"]
          .responses[`${VALIDATION_ERROR_PREFIX}.*`];

        expect(validationResponse.statusCode)
          .toBe("400");
        expect(validationResponse.responseTemplates?.["application/json"])
          .toContain("$message.substring");
        expect(post["x-amazon-apigateway-integration"].responses["Internal error.*"].statusCode)
          .toBe("500");
      },
    );

    it(
      "returns CORS headers on API Gateway default 4xx and 5xx responses",
      () => {
        const responses = resourcesOfType(
          template,
          "AWS::ApiGateway::GatewayResponse",
        );

        expect(responses)
          .toHaveLength(2);

        for (const [, response] of responses) {
          const properties = response.Properties as {
            ResponseParameters: Record<string, string>
            ResponseType: string
          };

          expect([
            "DEFAULT_4XX",
            "DEFAULT_5XX",
          ])
            .toContain(properties.ResponseType);
          expect(
            properties.ResponseParameters[
              "gatewayresponse.header.Access-Control-Allow-Origin"
            ],
          )
            .toContain("https://mileszko.pl");
          expect(
            properties.ResponseParameters[
              "gatewayresponse.header.Cache-Control"
            ],
          )
            .toContain("no-store");
          expect(
            properties.ResponseParameters[
              "gatewayresponse.header.Vary"
            ],
          )
            .toContain("Origin");
        }
      },
    );

    it(
      "serves the CORS preflight through a mock OPTIONS integration",
      () => {
        const [restApi] = resourcesOfType(
          template,
          "AWS::ApiGateway::RestApi",
        );
        const options = (
          restApi[1].Properties as unknown as RestApiProperties
        ).Body.paths[CONTACT_MESSAGES_PATH].options as {
          "x-amazon-apigateway-integration": {
            responses: Record<string, { statusCode: string }>
            type: string
          }
        };

        expect(options["x-amazon-apigateway-integration"].type)
          .toBe("mock");
        expect(options["x-amazon-apigateway-integration"].responses[""].statusCode)
          .toBe("204");
      },
    );

    it(
      "protects admin message routes with the JWT authorizer",
      () => {
        const routes = resourcesOfType(
          template,
          "AWS::ApiGatewayV2::Route",
        );
        const routeKeys = routes.map(([, resource]) =>
          resource.Properties.RouteKey);

        expect(routeKeys)
          .toEqual(expect.arrayContaining([
            "GET /admin/config",
            "GET /admin/messages",
            "GET /admin/messages/{messageId}",
            "DELETE /admin/messages/{messageId}",
            "POST /admin/messages/{messageId}/reply",
          ]));

        const configRoute = routes.find(([, resource]) =>
          resource.Properties.RouteKey === "GET /admin/config");

        expect(configRoute?.[1].Properties.AuthorizerId)
          .toBeUndefined();

        for (const [, resource] of routes) {
          if (resource.Properties.RouteKey === "GET /admin/config") {
            continue;
          }

          expect(resource.Properties.AuthorizerId)
            .toBeDefined();
        }

        const [authorizer] = resourcesOfType(
          template,
          "AWS::ApiGatewayV2::Authorizer",
        );

        expect(authorizer[1].Properties.AuthorizerType)
          .toBe("JWT");
      },
    );

    it(
      "configures DynamoDB keys, TTL, billing and deletion protection",
      () => {
        const tables = resourcesOfType(
          template,
          "AWS::DynamoDB::Table",
        );
        const contactTable = tables.find(([, resource]) =>
          JSON.stringify(resource.Properties.KeySchema)
            .includes("\"AttributeName\":\"Id\""));
        const inboundTable = tables.find(([, resource]) =>
          JSON.stringify(resource.Properties.KeySchema)
            .includes("\"AttributeName\":\"MessageId\""));

        for (const table of [
          contactTable,
          inboundTable,
        ]) {
          expect(table?.[1].Properties)
            .toMatchObject({
              BillingMode: "PAY_PER_REQUEST",
              DeletionProtectionEnabled: true,
              TimeToLiveSpecification: {
                AttributeName: "ExpiresAt",
                Enabled: true,
              },
            });
        }

        expect(
          JSON.stringify(
            inboundTable?.[1].Properties.GlobalSecondaryIndexes,
          ),
        )
          .toContain("MailboxReceivedAt");
      },
    );

    it(
      "blocks public S3 access, enforces TLS and encrypts inbound mail",
      () => {
        const buckets = resourcesOfType(
          template,
          "AWS::S3::Bucket",
        );

        expect(buckets.length)
          .toBeGreaterThanOrEqual(2);

        for (const [, bucket] of buckets) {
          expect(bucket.Properties.PublicAccessBlockConfiguration)
            .toEqual({
              BlockPublicAcls: true,
              BlockPublicPolicy: true,
              IgnorePublicAcls: true,
              RestrictPublicBuckets: true,
            });
        }

        const policies = resourcesOfType(
          template,
          "AWS::S3::BucketPolicy",
        );

        for (const [, policy] of policies) {
          expect(JSON.stringify(policy.Properties.PolicyDocument))
            .toContain("aws:SecureTransport");
        }

        expect(JSON.stringify(buckets.map(([, bucket]) =>
          bucket.Properties.BucketEncryption)))
          .toContain("aws:kms");
      },
    );

    it(
      "enables point-in-time recovery on both tables",
      () => {
        const tables = resourcesOfType(
          template,
          "AWS::DynamoDB::Table",
        );

        for (const [, table] of tables) {
          expect(table.Properties.PointInTimeRecoverySpecification)
            .toEqual({ PointInTimeRecoveryEnabled: true });
        }
      },
    );

    it(
      "requires TLS for SNS publishers",
      () => {
        const policies = resourcesOfType(
          template,
          "AWS::SNS::TopicPolicy",
        );

        expect(policies)
          .toHaveLength(2);

        for (const [, policy] of policies) {
          expect(JSON.stringify(policy.Properties.PolicyDocument))
            .toContain("aws:SecureTransport");
        }
      },
    );

    it(
      "scopes the contact handler to PutObject and PutItem",
      () => {
        const policies = resourcesOfType(
          template,
          "AWS::IAM::Policy",
        )
          .map(([, policy]) => JSON.stringify(
            policy.Properties.PolicyDocument,
          ));
        const contactPolicy = policies.find(serialized =>
          serialized.includes("sns:Publish") &&
          serialized.includes("dynamodb:PutItem"));

        expect(contactPolicy)
          .toBeDefined();
        expect(contactPolicy)
          .toContain("s3:PutObject");
        expect(contactPolicy)
          .not.toContain("s3:GetObject");
        expect(contactPolicy)
          .not.toContain("s3:DeleteObject");
        expect(contactPolicy)
          .not.toContain("dynamodb:DeleteItem");
      },
    );

    it(
      "attaches DLQs and failure destinations to async handlers",
      () => {
        const queues = resourcesOfType(
          template,
          "AWS::SQS::Queue",
        );
        const eventInvokeConfigs = resourcesOfType(
          template,
          "AWS::Lambda::EventInvokeConfig",
        );

        expect(queues)
          .toHaveLength(3);
        expect(eventInvokeConfigs)
          .toHaveLength(3);

        for (const [, config] of eventInvokeConfigs) {
          expect(JSON.stringify(config.Properties.DestinationConfig))
            .toContain("OnFailure");
        }
      },
    );

    it(
      "alarms every handler and the SES reputation metrics",
      () => {
        expect(resourcesOfType(
          template,
          "AWS::CloudWatch::Alarm",
        ))
          .toHaveLength(16);
      },
    );

    it(
      "hardens the admin Cognito user pool and client",
      () => {
        const [pool] = resourcesOfType(
          template,
          "AWS::Cognito::UserPool",
        );
        const policies = pool[1].Properties.Policies as {
          PasswordPolicy: {
            MinimumLength: number
            RequireDigits: boolean
            RequireLowercase: boolean
            RequireSymbols: boolean
            RequireUppercase: boolean
          }
        };

        expect(policies.PasswordPolicy)
          .toMatchObject({
            MinimumLength: 12,
            RequireLowercase: true,
            RequireSymbols: true,
            RequireUppercase: true,
          });
        expect(pool[1].Properties.AdminCreateUserConfig)
          .toMatchObject({ AllowAdminCreateUserOnly: true });
        expect(pool[1].Properties.MfaConfiguration)
          .toBe("ON");
        expect(pool[1].Properties.UserPoolTier)
          .toBe("ESSENTIALS");
        expect(pool[1].Properties.UserPoolAddOns)
          .toBeUndefined();
        expect(pool[1].Properties.DeletionProtection)
          .toBe("ACTIVE");

        const [client] = resourcesOfType(
          template,
          "AWS::Cognito::UserPoolClient",
        );

        expect(client[1].Properties)
          .toMatchObject({
            AllowedOAuthFlows: ["code"],
            AllowedOAuthScopes: ["openid", "email"],
            CallbackURLs: ["https://admin.mileszko.pl/"],
            GenerateSecret: false,
          });
        expect(client[1].Properties.AllowedOAuthFlows)
          .not.toContain("implicit");
      },
    );

    it(
      "never grants application Lambda roles wildcard actions or resources",
      () => {
        const lambdaRoleIds = new Set(
          lambdaResources(template)
            .filter(([, properties]) =>
              properties.Runtime === "nodejs26.x" &&
              properties.Architectures?.includes("arm64"))
            .map(([, properties]) => properties.Role?.["Fn::GetAtt"]?.[0])
            .filter((roleId): roleId is string => Boolean(roleId)),
        );
        const policies = resourcesOfType(
          template,
          "AWS::IAM::Policy",
        );

        expect(lambdaRoleIds.size)
          .toBeGreaterThan(0);

        for (const [, policy] of policies) {
          const roles = policy.Properties.Roles as
            undefined | { Ref?: string }[];

          if (
            !roles?.some(role =>
              role.Ref !== undefined && lambdaRoleIds.has(role.Ref))
          ) {
            continue;
          }

          const document = policy.Properties.PolicyDocument as {
            Statement?: IamStatement | IamStatement[]
          };
          const statements = Array.isArray(document.Statement) ?
            document.Statement :
            (document.Statement ? [document.Statement] : []);

          for (const statement of statements) {
            const actions = Array.isArray(statement.Action) ?
              statement.Action :
              (statement.Action ? [statement.Action] : []);

            for (const action of actions) {
              expect(action)
                .not.toBe("*");
              expect(action)
                .not.toMatch(/^[a-z0-9-]+:\*$/u);
            }

            const resources = Array.isArray(statement.Resource) ?
              statement.Resource :
              [statement.Resource];

            for (const resource of resources) {
              if (typeof resource === "string") {
                expect(resource)
                  .not.toBe("*");
              }
            }
          }
        }
      },
    );

    it(
      "scopes dead-letter queue grants and never trusts lambda unscoped",
      () => {
        const queuePolicies = resourcesOfType(
          template,
          "AWS::SQS::QueuePolicy",
        );

        expect(queuePolicies)
          .toHaveLength(3);

        for (const [, policy] of queuePolicies) {
          const document = policy.Properties.PolicyDocument as {
            Statement?: IamStatement | IamStatement[]
          };
          const statements = Array.isArray(document.Statement) ?
            document.Statement :
            (document.Statement ? [document.Statement] : []);

          for (const statement of statements) {
            const principal = statement.Principal as undefined |
              {
                Service?: string | string[]
              };
            const services = Array.isArray(principal?.Service) ?
              principal.Service :
              (principal?.Service ? [principal.Service] : []);

            if (
              statement.Effect !== "Allow" ||
              !new Set(services)
                .has("lambda.amazonaws.com")
            ) {
              continue;
            }

            expect(JSON.stringify(statement.Condition ?? {}))
              .toMatch(/aws:Source(?:Arn|Account)/u);
          }
        }
      },
    );

    it(
      "creates errors and throttle alarms for all five Lambda handlers",
      () => {
        const lambdaAlarms = resourcesOfType(
          template,
          "AWS::CloudWatch::Alarm",
        )
          .filter(([id]) => LAMBDA_ALARM_PATTERN.test(id));

        expect(lambdaAlarms)
          .toHaveLength(10);
      },
    );

    it(
      "routes business mailboxes into the inbound SES receipt rule",
      () => {
        const rules = resourcesOfType(
          template,
          "AWS::SES::ReceiptRule",
        );
        const inboundRule = rules.find(([, resource]) =>
          JSON.stringify(resource.Properties)
            .includes("kontakt@b2b.mileszko.pl"));

        expect(inboundRule)
          .toBeDefined();
      },
    );
  },
);
