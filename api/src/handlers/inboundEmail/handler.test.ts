import { describe, expect, it } from "vitest";

import { handler } from "./handler";

const variables: Record<string, string> = {
  AWS_REGION: "eu-central-1",
  INBOUND_EMAIL_BUCKET_NAME: "inbound-mail",
  INBOUND_EMAIL_TABLE_NAME: "InboundEmails",
};

describe(
  "inboundEmail Lambda handler",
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
          await expect(handler({
            Records: [],
          }))
            .resolves
            .toBeUndefined();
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
