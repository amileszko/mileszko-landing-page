import { describe, expect, it } from "vitest";

import { publicEnvSchema } from "./publicEnv";

const validEnv = {
  VITE_API_URL: "https://api.mileszko.pl",
  VITE_HOST_NAME: "https://mileszko.pl",
};

describe(
  "publicEnvSchema",
  () => {
    it(
      "accepts the public website URLs without a tag manager id",
      () => {
        expect(publicEnvSchema.parse(validEnv))
          .toEqual(validEnv);
      },
    );

    it(
      "accepts a tag manager id",
      () => {
        expect(publicEnvSchema.parse({
          ...validEnv,
          VITE_GOOGLE_TAG_MANAGER_ID: "GTM-E2E",
        }))
          .toMatchObject({
            VITE_GOOGLE_TAG_MANAGER_ID: "GTM-E2E",
          });
      },
    );

    it(
      "treats an empty tag manager id as absent",
      () => {
        const parsed = publicEnvSchema.parse({
          ...validEnv,
          VITE_GOOGLE_TAG_MANAGER_ID: "",
        });

        expect(parsed.VITE_GOOGLE_TAG_MANAGER_ID)
          .toBeUndefined();
      },
    );

    it(
      "rejects an invalid URL",
      () => {
        const result = publicEnvSchema.safeParse({
          ...validEnv,
          VITE_API_URL: "not-a-url",
        });

        expect(result.success)
          .toBe(false);

        if (!result.success) {
          expect(result.error.issues[0]?.message)
            .toBe("Invalid URL");
          expect(result.error.issues[0]?.path)
            .toEqual(["VITE_API_URL"]);
        }
      },
    );

    it(
      "rejects a malformed tag manager id",
      () => {
        const result = publicEnvSchema.safeParse({
          ...validEnv,
          VITE_GOOGLE_TAG_MANAGER_ID: "gtm-abc",
        });

        expect(result.success)
          .toBe(false);

        if (!result.success) {
          expect(result.error.issues[0]?.message)
            .toBe("Invalid string: must match pattern /^GTM-[A-Z0-9]+$/");
          expect(result.error.issues[0]?.path)
            .toEqual(["VITE_GOOGLE_TAG_MANAGER_ID"]);
        }
      },
    );
  },
);
