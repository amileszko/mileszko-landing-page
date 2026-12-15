import { describe, expect, it } from "vitest";

import { handler } from "./handler";

const CONTACT_TABLE = "ContactMessages";
const INBOUND_TABLE = "InboundEmails";
const BUCKET = "contact-attachments";
const TOPIC_ARN = "arn:aws:sns:eu-central-1:123456789012:contact";
const CONTACT_EMAIL = "kontakt@b2b.mileszko.pl";
const WEBSITE_URL = "https://mileszko.pl";
const REQUEST_ID = "request-1";

describe(
  "contactMessage Lambda handler",
  () => {
    it(
      "boots the entrypoint from environment variables on first invocation",
      async () => {
        const variables: Record<string, string> = {
          AWS_REGION: "eu-central-1",
          CONTACT_EMAIL,
          DYNAMODB_TABLE_NAME: CONTACT_TABLE,
          INBOUND_EMAIL_TABLE_NAME: INBOUND_TABLE,
          S3_BUCKET_NAME: BUCKET,
          SNS_TOPIC_ARN: TOPIC_ARN,
          WEBSITE_URL,
        };
        const original = Object.fromEntries(
          Object.keys(variables)
            .map(key => [key, process.env[key]]),
        );

        Object.assign(
          process.env,
          variables,
        );

        try {
          await expect(handler({
            body: "",
            contentType: "",
            requestId: REQUEST_ID,
          }))
            .rejects
            .toMatchObject({ code: "INVALID_MULTIPART" });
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
