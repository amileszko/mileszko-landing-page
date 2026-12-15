import { describe, expect, it } from "vitest";

import { buildComputedConfigurationSummary } from "./engine";
import { DEFAULT_CONFIGURATOR_STATES } from "./schema";
import {
  assertSafeConfiguratorResumeUrl,
  configurationSummarySchema,
  isSafeConfiguratorResumeUrl,
} from "./summary";
import { type z } from "./zod";

const PRODUCTION_ORIGIN = "https://mileszko.pl";

describe(
  "configuration summary read model",
  () => {
    it(
      "treats a non-array lineItems value as an empty list",
      () => {
        expect(configurationSummarySchema.parse({
          lineItems: "nope",
        }).lineItems)
          .toEqual([]);
      },
    );

    it(
      "drops incomplete, blank, and non-object line items",
      () => {
        const summary = configurationSummarySchema.parse({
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
        const summary = configurationSummarySchema.parse({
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
        expect(configurationSummarySchema.parse({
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
        expect(configurationSummarySchema.parse({
          contextItems: "Kontekst",
        }).contextItems)
          .toEqual([]);
      },
    );

    it(
      "strips fields the dossier does not render",
      () => {
        expect(configurationSummarySchema.parse({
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

    it(
      "parses the computed summary produced by the engine",
      () => {
        const computed = buildComputedConfigurationSummary(
          DEFAULT_CONFIGURATOR_STATES.mvp,
          "https://mileszko.pl",
        );
        const parsed = configurationSummarySchema.parse(
          computed satisfies z.input<typeof configurationSummarySchema>,
        );

        expect(parsed.moduleTitle)
          .toBe(computed.moduleTitle);
        expect(parsed.totalLabel)
          .toBe(computed.totalLabel);
        expect(parsed.timelineLabel)
          .toBe(computed.timelineLabel);
        expect(parsed.resumeUrl)
          .toBe(computed.resumeUrl);
        expect(parsed.lineItems)
          .toEqual(computed.lineItems);
      },
    );
  },
);

describe(
  "isSafeConfiguratorResumeUrl",
  () => {
    it(
      "validates the canonical configurator URL",
      () => {
        for (const url of [
          "https://mileszko.pl/wycena?t=mvp",
          "https://mileszko.pl/wycena",
        ]) {
          expect(isSafeConfiguratorResumeUrl(
            url,
            PRODUCTION_ORIGIN,
          ))
            .toBe(true);
        }

        for (const url of [
          [
            "http:",
            "//mileszko.pl/wycena?t=mvp",
          ].join(""),
          "https://mileszko.pl.evil.example/wycena?t=mvp",
          "https://mileszko.pl/oferta",
          [
            "java",
            "script:alert(1)",
          ].join(""),
          "",
          " ".repeat(3),
          undefined,
        ]) {
          expect(isSafeConfiguratorResumeUrl(
            url,
            PRODUCTION_ORIGIN,
          ))
            .toBe(false);
        }
      },
    );

    it(
      "uses the provided website origin",
      () => {
        expect(isSafeConfiguratorResumeUrl(
          "https://staging.mileszko.pl/wycena?t=mvp",
          "https://staging.mileszko.pl",
        ))
          .toBe(true);
        expect(isSafeConfiguratorResumeUrl(
          "https://mileszko.pl/wycena?t=mvp",
          "https://staging.mileszko.pl",
        ))
          .toBe(false);
      },
    );

    it(
      "rejects http for a non-local website origin",
      () => {
        expect(isSafeConfiguratorResumeUrl(
          [
            "http:",
            "//staging.example.com/wycena?t=mvp",
          ].join(""),
          [
            "http:",
            "//staging.example.com",
          ].join(""),
        ))
          .toBe(false);
      },
    );

    it(
      "allows http only when the website origin is local",
      () => {
        expect(isSafeConfiguratorResumeUrl(
          "http://127.0.0.1:4173/wycena?t=mvp",
          "http://127.0.0.1:4173",
        ))
          .toBe(true);
        expect(isSafeConfiguratorResumeUrl(
          "http://localhost:4173/wycena",
          "http://localhost:4173",
        ))
          .toBe(true);
        expect(isSafeConfiguratorResumeUrl(
          "http://127.0.0.1:4173/wycena",
          PRODUCTION_ORIGIN,
        ))
          .toBe(false);
        expect(isSafeConfiguratorResumeUrl(
          [
            "http:",
            "//files.example.com/wycena",
          ].join(""),
          [
            "http:",
            "//files.example.com",
          ].join(""),
        ))
          .toBe(false);
        expect(isSafeConfiguratorResumeUrl(
          "https://mileszko.pl/wycena",
          "not a url",
        ))
          .toBe(false);
        expect(isSafeConfiguratorResumeUrl(
          "ftp://127.0.0.1/wycena",
          "ftp://127.0.0.1",
        ))
          .toBe(false);
      },
    );
  },
);

describe(
  "assertSafeConfiguratorResumeUrl",
  () => {
    it(
      "accepts a safe production URL",
      () => {
        expect(() => {
          assertSafeConfiguratorResumeUrl(
            "https://mileszko.pl/wycena?t=mvp",
            PRODUCTION_ORIGIN,
          );
        })
          .not.toThrow();
      },
    );

    it(
      "accepts local http URLs",
      () => {
        expect(() => {
          assertSafeConfiguratorResumeUrl(
            "http://localhost:4173/wycena?t=mvp",
            "http://localhost:4173",
          );
        })
          .not.toThrow();
        expect(() => {
          assertSafeConfiguratorResumeUrl(
            "http://127.0.0.1:4173/wycena",
            "http://127.0.0.1:4173",
          );
        })
          .not.toThrow();
      },
    );

    it(
      "rejects wrong origin, pathname, protocol and malformed URLs",
      () => {
        for (const [resumeUrl, origin] of [
          [
            "https://evil.example/wycena?t=mvp",
            PRODUCTION_ORIGIN,
          ],
          [
            "https://mileszko.pl/oferta",
            PRODUCTION_ORIGIN,
          ],
          [
            [
              "http:",
              "//mileszko.pl/wycena?t=mvp",
            ].join(""),
            PRODUCTION_ORIGIN,
          ],
          [
            "not a url",
            PRODUCTION_ORIGIN,
          ],
        ]) {
          expect(() => {
            assertSafeConfiguratorResumeUrl(resumeUrl, origin);
          })
            .toThrow("Unsafe configurator resume URL.");
        }
      },
    );
  },
);
