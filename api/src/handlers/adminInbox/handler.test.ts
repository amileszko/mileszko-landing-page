import { type APIGatewayProxyEventV2 } from "aws-lambda";
import { describe, expect, it } from "vitest";

import { handler } from "./handler";

const variables: Record<string, string> = {
  ADMIN_CORS_ORIGIN: "https://admin.mileszko.pl",
  ADMIN_REDIRECT_URI: "https://admin.mileszko.pl/",
  AWS_REGION: "eu-central-1",
  COGNITO_CLIENT_ID: "cognito-client",
  COGNITO_DOMAIN: "https://auth.mileszko.pl",
  CONTACT_MESSAGES_TABLE_NAME: "ContactMessages",
  INBOUND_EMAIL_BUCKET_NAME: "inbound-mail",
  INBOUND_EMAIL_TABLE_NAME: "InboundEmails",
  MAIL_DOMAIN: "mileszko.pl",
  MAIL_FROM_EMAIL: "kontakt@b2b.mileszko.pl",
  MAIL_FROM_NAME: "Amadeusz Mileszko",
  SES_CONFIGURATION_SET_NAME: "ses-config",
};

describe(
  "adminInbox Lambda handler",
  () => {
    it(
      "boots the entrypoint from environment variables on first invocation",
      async () => {
        const original = Object.fromEntries(
          Object.keys(variables)
            .map(key => [key, process.env[key]]),
        );

        Object.assign(
          process.env,
          variables,
        );

        try {
          const event = {
            rawPath: "/admin/config",
            requestContext: { http: { method: "GET" } },
          } as unknown as APIGatewayProxyEventV2;
          const response = await handler(event) as {
            body: string
            statusCode: number
          };
          const body = JSON.parse(response.body) as { clientId: string };

          expect(response.statusCode)
            .toBe(200);
          expect(body.clientId)
            .toBe("cognito-client");
        }
        finally {
          for (const [key, value] of Object.entries(original)) {
            if (value === undefined) {
              Reflect.deleteProperty(
                process.env,
                key,
              );
            }
            else {
              process.env[key] = value;
            }
          }
        }
      },
    );
  },
);
