import { describe, expect, it } from "vitest";

import { adminConfigurationSummarySchema } from "./configurationSummary";

describe(
  "admin configuration summary",
  () => {
    it(
      "treats a non-array lineItems value as an empty list",
      () => {
        expect(adminConfigurationSummarySchema.parse({
          lineItems: "nope",
        }).lineItems)
          .toEqual([]);
      },
    );

    it(
      "drops incomplete, blank, and non-object line items",
      () => {
        const summary = adminConfigurationSummarySchema.parse({
          lineItems: [
            {
              label: "Moduł",
              priceDeltaLabel: "  10 000 zł  ",
            },
            {
              label: "Pusty",
              priceDeltaLabel: " ".repeat(3),
            },
            {
              label: " ".repeat(3),
              priceDeltaLabel: "10 zł",
            },
            {
              priceDeltaLabel: "10 zł",
            },
            12,
          ],
        });

        expect(summary.lineItems)
          .toEqual([
            {
              label: "Moduł",
              priceDeltaLabel: "  10 000 zł  ",
            },
          ]);
      },
    );

    it(
      "drops blank display text and keeps the original padded text",
      () => {
        const summary = adminConfigurationSummarySchema.parse({
          extraNoteLabel: " ".repeat(3),
          moduleTitle: "  Moduł  ",
          totalLabel: "63 500 zł",
        });

        expect(summary.extraNoteLabel)
          .toBeUndefined();
        expect(summary.moduleTitle)
          .toBe("  Moduł  ");
        expect(summary.totalLabel)
          .toBe("63 500 zł");
      },
    );

    it(
      "keeps only non-empty string context items",
      () => {
        expect(adminConfigurationSummarySchema.parse({
          contextItems: [
            "Kontekst",
            12,
            {},
            " ".repeat(3),
            "Drugi",
          ],
        }).contextItems)
          .toEqual([
            "Kontekst",
            "Drugi",
          ]);
        expect(adminConfigurationSummarySchema.parse({
          contextItems: "Kontekst",
        }).contextItems)
          .toEqual([]);
      },
    );

    it(
      "strips fields the dossier does not render",
      () => {
        expect(adminConfigurationSummarySchema.parse({
          moduleTitle: "MVP",
          rawState: { t: "mvp" },
          totalLabel: "10 zł",
          track: "mvp",
        }))
          .toEqual({
            contextItems: [],
            lineItems: [],
            moduleTitle: "MVP",
            totalLabel: "10 zł",
          });
      },
    );
  },
);
