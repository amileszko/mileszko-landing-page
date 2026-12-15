import { PUBLIC_VALIDATION_ERROR_CODES } from "@mileszko-landing-page/contact";
import {
  ADMIN_ERROR_CODES,
  MAX_REPLY_LENGTH,
} from "@mileszko-landing-page/inbox";
import { describe, expect, it } from "vitest";

import { ADMIN_ERRORS } from "./adminErrors";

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
      "uses each admin error code once",
      () => {
        const codes = Object.values(ADMIN_ERRORS)
          .map(error => error.code);

        expect(new Set(codes))
          .toEqual(new Set(ADMIN_ERROR_CODES));
        expect(codes)
          .toHaveLength(ADMIN_ERROR_CODES.length);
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
