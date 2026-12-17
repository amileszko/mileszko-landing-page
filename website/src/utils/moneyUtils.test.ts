import { describe, expect, it } from "vitest";

import { formatMoney } from "./moneyUtils";

describe(
  "money formatting",
  () => {
    it(
      "formats PLN amounts with Polish grouping and the zł symbol",
      () => {
        expect(formatMoney({
          currency: "PLN",
          value: 4500,
        }))
          .toBe("4\u{00A0}500\u{00A0}zł");
        expect(formatMoney({
          currency: "PLN",
          value: 35_000,
        }))
          .toBe("35\u{00A0}000\u{00A0}zł");
      },
    );

    it(
      "uses known currency symbols and normalizes the code fallback",
      () => {
        expect(formatMoney({
          currency: "EUR",
          value: 9000,
        }))
          .toBe("9\u{00A0}000\u{00A0}€");
        expect(formatMoney({
          currency: "chf",
          value: 1200,
        }))
          .toBe("1\u{00A0}200\u{00A0}CHF");
      },
    );
  },
);
