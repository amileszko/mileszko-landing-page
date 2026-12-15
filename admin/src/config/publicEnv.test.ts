import { describe, expect, it } from "vitest";
import { z } from "zod";

import { publicEnvSchema } from "./publicEnv";

const validEnv = {
  VITE_ADMIN_API_URL: "https://api.admin.mileszko.pl",
  VITE_WEBSITE_ORIGIN: "https://mileszko.pl",
};

describe(
  "publicEnvSchema",
  () => {
    it(
      "accepts the admin API and website origins",
      () => {
        expect(publicEnvSchema.parse(validEnv))
          .toEqual(validEnv);
      },
    );

    it(
      "strips trailing slashes from both URLs",
      () => {
        expect(publicEnvSchema.parse({
          VITE_ADMIN_API_URL: `${validEnv.VITE_ADMIN_API_URL}/`,
          VITE_WEBSITE_ORIGIN: `${validEnv.VITE_WEBSITE_ORIGIN}//`,
        }))
          .toEqual(validEnv);
      },
    );

    it(
      "does not compile schemas with new Function",
      () => {
        expect(z.config().jitless)
          .toBe(true);
      },
    );
    it(
      "rejects a missing admin URL",
      () => {
        const result = publicEnvSchema.safeParse({
          VITE_WEBSITE_ORIGIN: validEnv.VITE_WEBSITE_ORIGIN,
        });

        expect(result.success)
          .toBe(false);
      },
    );

    it(
      "rejects an invalid API URL",
      () => {
        const result = publicEnvSchema.safeParse({
          ...validEnv,
          VITE_ADMIN_API_URL: "not-a-url",
        });

        expect(result.success)
          .toBe(false);

        if (!result.success) {
          expect(result.error.issues[0]?.message)
            .toBe("Invalid URL");
          expect(result.error.issues[0]?.path)
            .toEqual(["VITE_ADMIN_API_URL"]);
        }
      },
    );
  },
);
