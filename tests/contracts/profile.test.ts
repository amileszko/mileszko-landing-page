import fs from "node:fs";
import { describe, expect, it } from "vitest";

import profile from "../../website/src/i18n/pl/profile.json";

const cvPath = new URL(
  "../../website/public/amadeusz_mileszko_cv.pdf",
  import.meta.url,
);

describe(
  "unlisted profile contract",
  () => {
    it(
      "keeps the 2026 facts and removes stale commercial claims",
      () => {
        const copy = JSON.stringify(profile);

        for (const fact of [
          "PwC",
          "mileszko.pl",
          "Retrivis",
          "aveneo",
          "apetit.io",
          "Politechnika Poznańska",
          "8ff6f92eba7d4866aad229182b158fcd",
          "Data Ninja",
        ]) {
          expect(copy)
            .toContain(fact);
        }

        expect(copy)
          .not.toMatch(/150\s*zł\/h/iu);
        expect(copy)
          .not.toContain("sierpień 2025");
        expect(copy)
          .not.toContain("relokacj");
      },
    );

    it(
      "ships a CV below the 120 KB delivery budget",
      () => {
        expect(fs.statSync(cvPath).size)
          .toBeLessThan(120 * 1024);
      },
    );
  },
);
