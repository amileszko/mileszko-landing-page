import { describe, expect, it, vi } from "vitest";

import { handler } from "./handler";

vi.mock("node:fs", () => ({
  default: {
    readFileSync: vi.fn(() => "<p>Template</p>"),
  },
}));

const environment: Record<string, string> = {
  AWS_REGION: "eu-central-1",
  SES_CONFIGURATION_SET_NAME: "ses-config",
  SES_RECIPIENT_EMAIL: "kontakt@b2b.mileszko.pl",
  SES_REPLY_TO_EMAIL: "kontakt@b2b.mileszko.pl",
  SES_SENDER_EMAIL: "kontakt@b2b.mileszko.pl",
};

describe(
  "notificationEmail Lambda handler",
  () => {
    it(
      "boots the entrypoint from environment variables on first invocation",
      async () => {
        const original = Object.fromEntries(
          Object.keys(environment)
            .map(key => [key, process.env[key]]),
        );

        Object.assign(
          process.env,
          environment,
        );

        try {
          await expect(handler({ Records: [] }))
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
