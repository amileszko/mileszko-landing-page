import {
  CooperationType,
  ReferralSource,
} from "@mileszko-landing-page/contact";
import { ADMIN_ERROR_CODES } from "@mileszko-landing-page/inbox";
import { describe, expect, it } from "vitest";

import i18next, { initI18next } from "./config";
import cooperation from "./pl/cooperation.json";
import errors from "./pl/errors.json";
import referralSource from "./pl/referralSource.json";

const LEGACY_COOPERATION_TYPES = [
  "AUDIT",
  "MENTORING",
  "MVP",
  "REFACTORING",
] as const;

const cooperationCopy: Record<string, string> = cooperation;
const errorCopy: Record<string, string> = errors;
const referralSourceCopy: Record<string, string> = referralSource;

describe(
  "admin copy",
  () => {
    it(
      "covers legacy and current cooperation types",
      () => {
        for (const cooperationType of [
          ...LEGACY_COOPERATION_TYPES,
          ...Object.values(CooperationType),
        ]) {
          expect(cooperationCopy[cooperationType].length)
            .toBeGreaterThan(0);
        }
      },
    );

    it(
      "covers every referral source",
      () => {
        for (const source of Object.values(ReferralSource)) {
          expect(referralSourceCopy[source].length)
            .toBeGreaterThan(0);
        }
      },
    );

    it(
      "covers every admin error code",
      () => {
        for (const code of ADMIN_ERROR_CODES) {
          expect(errorCopy[code].length)
            .toBeGreaterThan(0);
        }
      },
    );

    it(
      "formats the reply limit with a polish thousands separator",
      async () => {
        await initI18next();

        expect(i18next.t(
          "errors:REPLY_INVALID",
          { maxLength: 12_345 },
        ))
          .toMatch(/12\s345/);
      },
    );

    it(
      "does not html-escape interpolated values",
      async () => {
        await initI18next();

        const value = "A & B / <x> \"quoted\"";

        expect(i18next.t(
          "common:missingKey",
          {
            defaultValue: "{{value}}",
            value,
          },
        ))
          .toBe(value);
      },
    );
  },
);
