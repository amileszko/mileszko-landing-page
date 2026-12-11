import {
  COOPERATION_TYPES,
  LEGACY_COOPERATION_TYPES,
} from "@mileszko-landing-page/contracts";
import fs from "node:fs";
import { describe, expect, it } from "vitest";

import { isSafeConfiguratorResumeUrl } from "../../admin/dossier.js";

describe(
  "admin configurator dossier",
  () => {
    it(
      "validates the canonical configurator URL",
      () => {
        for (const url of [
          "https://mileszko.pl/wycena?t=mvp",
          "https://mileszko.pl/wycena",
        ]) {
          expect(isSafeConfiguratorResumeUrl(url))
            .toBe(true);
        }

        for (const url of [
          ["http:", "//mileszko.pl/wycena?t=mvp"].join(""),
          "https://mileszko.pl.evil.example/wycena?t=mvp",
          "https://mileszko.pl/oferta",
          "javascript:alert(1)",
          "",
        ]) {
          expect(isSafeConfiguratorResumeUrl(url))
            .toBe(false);
        }
      },
    );

    it(
      "uses ADMIN_CONFIG.websiteOrigin when provided",
      () => {
        const globalWithConfig = globalThis as {
          ADMIN_CONFIG?: { websiteOrigin?: string }
        };
        const originalConfig = globalWithConfig.ADMIN_CONFIG;

        try {
          globalWithConfig.ADMIN_CONFIG = {
            websiteOrigin: "https://staging.mileszko.pl",
          };

          expect(isSafeConfiguratorResumeUrl(
            "https://staging.mileszko.pl/wycena?t=mvp",
          ))
            .toBe(true);
          expect(isSafeConfiguratorResumeUrl(
            "https://mileszko.pl/wycena?t=mvp",
          ))
            .toBe(false);
        }
        finally {
          globalWithConfig.ADMIN_CONFIG = originalConfig;
        }
      },
    );

    it(
      "ships copy for legacy and new cooperation values",
      () => {
        const adminCopy = JSON.parse(
          fs.readFileSync(
            new URL(
              "../../admin/copy.pl.json",
              import.meta.url,
            ),
            "utf8",
          ),
        ) as {
          cooperationValues?: Record<string, string>
        };

        for (const cooperation of [
          ...LEGACY_COOPERATION_TYPES,
          ...COOPERATION_TYPES,
        ]) {
          expect(adminCopy.cooperationValues?.[cooperation])
            .toEqual(expect.any(String));
          expect(adminCopy.cooperationValues?.[cooperation]?.length)
            .toBeGreaterThan(0);
        }
      },
    );
  },
);
