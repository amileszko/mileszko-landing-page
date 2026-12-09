import { describe, expect, it } from "vitest";

import configurator from "./pl/configurator.json";

describe(
  "configurator copy",
  () => {
    it(
      "keeps the SERP title branded and inside the target range",
      () => {
        expect(configurator.title.length)
          .toBeLessThanOrEqual(72);
        expect(configurator.title)
          .toMatch(/\| Amadeusz Mileszko$/);
        expect(configurator.title)
          .toContain("Kalkulator wyceny");
        expect(configurator.description.length)
          .toBeGreaterThanOrEqual(140);
        expect(configurator.description.length)
          .toBeLessThanOrEqual(155);
      },
    );

    it(
      "uses the configurator language and pairs OPEX",
      () => {
        expect(configurator.hero.eyebrow)
          .toBe("SPECYFIKACJA ONLINE // KONFIGURATOR WYCENY");
        expect(configurator.hero.eyebrow)
          .not.toContain("B2B");
        expect(configurator.receipt.opex)
          .toContain("(OPEX)");
      },
    );

    it(
      "states the one-business-day response without the 24 h parenthetical",
      () => {
        const serialized = JSON.stringify(configurator);

        expect(serialized)
          .not.toContain("do 24 h");
        expect(configurator.trust.items[0].description)
          .toContain("w 1 dzień roboczy");
        expect(configurator.faq.items[4].answer)
          .toContain("W 1 dzień roboczy");
      },
    );
  },
);
