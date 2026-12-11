import fs from "node:fs";
import { describe, expect, it } from "vitest";

import { MAX_REPLY_LENGTH } from "./admin";
import { ADMIN_ERRORS } from "./adminErrors";
import { PUBLIC_VALIDATION_ERROR_CODES } from "./contactErrorCodes";

const adminCopy = JSON.parse(
  fs.readFileSync(
    new URL(
      "../../../admin/copy.pl.json",
      import.meta.url,
    ),
    "utf8",
  ),
) as {
  errors?: Record<string, string>
};

describe(
  "admin errors",
  () => {
    it(
      "has a non-empty English message for every error",
      () => {
        for (const error of Object.values(ADMIN_ERRORS)) {
          expect(error.message.length)
            .toBeGreaterThan(0);
        }
      },
    );

    it(
      "uses the configured reply limit in the message",
      () => {
        expect(ADMIN_ERRORS.replyInvalid.message)
          .toContain(MAX_REPLY_LENGTH.toLocaleString("en-US"));
      },
    );

    it(
      "returns the reply limit as structured details",
      () => {
        expect(ADMIN_ERRORS.replyInvalid.details.maxLength)
          .toBe(MAX_REPLY_LENGTH);
      },
    );

    it(
      "has admin copy for every API error code",
      () => {
        for (const error of Object.values(ADMIN_ERRORS)) {
          expect(adminCopy.errors?.[error.code])
            .toEqual(expect.any(String));
          expect(adminCopy.errors?.[error.code]?.length)
            .toBeGreaterThan(0);
        }
      },
    );

    it(
      "exposes a unique, well-formed public validation error code for every failure",
      () => {
        expect(new Set(PUBLIC_VALIDATION_ERROR_CODES).size)
          .toBe(PUBLIC_VALIDATION_ERROR_CODES.length);

        for (const code of PUBLIC_VALIDATION_ERROR_CODES) {
          expect(code)
            .toMatch(/^[A-Z][A-Z0-9_]*$/u);
        }
      },
    );
  },
);
