import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import {
  listCopyFiles,
  normalizeNumericSpacing,
} from "../../scripts/normalize-numeric-spacing";

const ROOT = path.resolve(import.meta.dirname, "../..");

describe(
  "number typography",
  () => {
    it(
      "applies the documented rules deterministically",
      () => {
        expect(normalizeNumericSpacing(
          "od 4 500 — 52 500 zł / mies. netto oraz 48 h i 30 dni",
        ))
          .toBe(
            "od 4\u{00A0}500–52\u{00A0}500\u{00A0}zł/mies.\u{00A0}netto oraz 48\u{00A0}h i 30\u{00A0}dni",
          );
        expect(normalizeNumericSpacing("usługa—opis oraz tekst — zdanie"))
          .toBe("usługa – opis oraz tekst – zdanie");
      },
    );

    it(
      "keeps static copy in canonical non-breaking numeric form",
      () => {
        const drifted = listCopyFiles(ROOT)
          .filter((file) => {
            const content = fs.readFileSync(
              file,
              "utf8",
            );

            return normalizeNumericSpacing(content) !== content;
          })
          .map(file => path.relative(ROOT, file));

        expect(drifted)
          .toEqual([]);
      },
    );
  },
);
