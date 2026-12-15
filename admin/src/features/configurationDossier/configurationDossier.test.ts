import {
  type AdminConfigurationSummary,
} from "@mileszko-landing-page/admin-contract";
import { describe, expect, it } from "vitest";

import { buildConfigurationDossier } from "./configurationDossier";

const WEBSITE_ORIGIN = "https://mileszko.pl";

const configuration = (
  overrides: Partial<AdminConfigurationSummary> = {},
): AdminConfigurationSummary => ({
  contextItems: [],
  extraNoteLabel: undefined,
  lineItems: [],
  moduleCode: undefined,
  moduleTitle: undefined,
  opexLabel: undefined,
  resumeUrl: undefined,
  safeStartLabel: undefined,
  timelineLabel: undefined,
  totalLabel: undefined,
  ...overrides,
});

describe(
  "buildConfigurationDossier",
  () => {
    it(
      "hides a dossier that has neither a title nor a total",
      () => {
        expect(buildConfigurationDossier(
          undefined,
          WEBSITE_ORIGIN,
        ))
          .toBeUndefined();
        expect(buildConfigurationDossier(
          configuration({
            extraNoteLabel: "Notatka",
            lineItems: [
              {
                label: "Moduł",
                priceDeltaLabel: "10 000 zł",
              },
            ],
          }),
          WEBSITE_ORIGIN,
        ))
          .toBeUndefined();
      },
    );

    it(
      "shows a title without a summary",
      () => {
        expect(buildConfigurationDossier(
          configuration({
            moduleCode: "MVP",
            moduleTitle: "Aplikacja MVP",
          }),
          WEBSITE_ORIGIN,
        ))
          .toEqual({
            lineItems: [],
            moduleCode: "MVP",
            moduleTitle: "Aplikacja MVP",
          });
      },
    );

    it(
      "shows a total without optional summary rows",
      () => {
        const dossier = buildConfigurationDossier(
          configuration({ totalLabel: "63 500 zł" }),
          WEBSITE_ORIGIN,
        );

        expect(dossier)
          .toEqual({
            lineItems: [],
            summary: { total: "63 500 zł" },
          });
        expect(dossier)
          .not
          .toHaveProperty("moduleCode");
        expect(dossier)
          .not
          .toHaveProperty("moduleTitle");
        expect(dossier)
          .not
          .toHaveProperty("safeStart");
        expect(dossier)
          .not
          .toHaveProperty("extraNote");
      },
    );

    it(
      "maps line items, context, summary rows, notes and a safe resume link",
      () => {
        const resumeUrl = "https://mileszko.pl/wycena?t=mvp";

        expect(buildConfigurationDossier(
          configuration({
            contextItems: [
              "Płatności",
              "Panel",
            ],
            extraNoteLabel: "Doprecyzowanie po warsztacie.",
            lineItems: [
              {
                id: "payments",
                label: "Płatności",
                priceDeltaLabel: "+ 8 000 zł",
              },
            ],
            moduleTitle: "Aplikacja MVP",
            opexLabel: "1 500 zł / mies.",
            resumeUrl,
            safeStartLabel: "Diagnoza przed budową.",
            timelineLabel: "8–12 tygodni",
            totalLabel: "63 500 zł",
          }),
          WEBSITE_ORIGIN,
        ))
          .toEqual({
            contextText: "Płatności • Panel",
            extraNote: "Doprecyzowanie po warsztacie.",
            lineItems: [
              {
                id: "payments",
                label: "Płatności",
                priceDeltaLabel: "+ 8 000 zł",
              },
            ],
            moduleTitle: "Aplikacja MVP",
            resumeUrl,
            safeStart: "Diagnoza przed budową.",
            summary: {
              opex: "1 500 zł / mies.",
              timeline: "8–12 tygodni",
              total: "63 500 zł",
            },
          });
      },
    );

    it(
      "keeps a single context item",
      () => {
        expect(buildConfigurationDossier(
          configuration({
            contextItems: ["Płatności"],
            moduleTitle: "Aplikacja MVP",
          }),
          WEBSITE_ORIGIN,
        )?.contextText)
          .toBe("Płatności");
      },
    );

    it(
      "omits an unsafe resume URL",
      () => {
        expect(buildConfigurationDossier(
          configuration({
            moduleTitle: "Aplikacja MVP",
            resumeUrl: "https://mileszko.pl/oferta",
          }),
          WEBSITE_ORIGIN,
        )?.resumeUrl)
          .toBeUndefined();
      },
    );
  },
);
