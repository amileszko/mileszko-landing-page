import { describe, expect, it } from "vitest";

import { SAFE_START_LABELS, TRACK_CATALOG, TRACK_IDS } from "./catalog";

describe(
  "configurator catalog",
  () => {
    it(
      "explains every selectable option in plain Polish",
      () => {
        const missing: string[] = [];

        for (const trackId of TRACK_IDS) {
          for (const field of Object.values(TRACK_CATALOG[trackId].fields)) {
            for (const option of field.options ?? []) {
              if (!option.explainer || option.explainer.length < 80) {
                missing.push(`${trackId}.${option.id}`);
              }
            }
          }
        }

        expect(missing)
          .toEqual([]);
      },
    );

    it(
      "keeps every explainer in one natural size and voice",
      () => {
        const explainers: string[] = [];

        for (const trackId of TRACK_IDS) {
          for (const field of Object.values(TRACK_CATALOG[trackId].fields)) {
            for (const option of field.options ?? []) {
              explainers.push(option.explainer ?? "");
            }
          }
        }

        expect(explainers)
          .toHaveLength(51);
        for (const explainer of explainers) {
          expect(explainer.length)
            .toBeGreaterThanOrEqual(130);
          expect(explainer.length)
            .toBeLessThanOrEqual(220);
        }
        expect(explainers.join(" "))
          .not.toMatch(/Wybierz (?:ten|tę|te)\b/u);
      },
    );

    it(
      "pairs canonical acronyms and inclusive MVP labels",
      () => {
        const allExplainers = TRACK_IDS
          .flatMap(trackId => Object.values(TRACK_CATALOG[trackId].fields))
          .flatMap(field => field.options ?? [])
          .map(option => option.explainer ?? "")
          .join(" ");
        const mvpOptions = TRACK_CATALOG.mvp.fields.scale.options ?? [];

        expect(allExplainers)
          .toContain("(IaC)");
        expect(allExplainers)
          .toContain("(CI/CD)");
        expect(allExplainers)
          .toContain("(DPA)");
        expect(allExplainers)
          .toContain("(RAG)");
        expect(allExplainers)
          .toContain("(RLS)");
        expect(mvpOptions.find(option => option.id === "mvp")?.label)
          .not.toContain("B2B");
        expect(mvpOptions.find(option => option.id === "platform")?.label)
          .not.toContain("B2B");
        expect(mvpOptions.find(option => option.id === "platform")?.label)
          .toContain("wielodostępna");
      },
    );

    it(
      "keeps the 6+ module platform timeline aligned with the guides",
      () => {
        const platform = TRACK_CATALOG.mvp.fields.scale.options
          ?.find(option => option.id === "platform");

        expect(platform?.timeline)
          .toEqual({
            max: 10,
            min: 6,
          });
      },
    );

    it(
      "keeps MOD. 01 safe-start wording aligned with the Blueprint stage",
      () => {
        expect(SAFE_START_LABELS.mvp)
          .toContain("Etapu 1 (Blueprint i makiety)");
        expect(SAFE_START_LABELS.mvp)
          .toContain("4 500 zł netto");
      },
    );

    it(
      "describes PII masking without doubled conjunctions",
      () => {
        expect(TRACK_CATALOG.ai.fields.privacy.options
          ?.find(option => option.id === "pii_masking")?.label)
          .toBe("Chmura w UE z automatyczną anonimizacją danych osobowych i kwot");
      },
    );
  },
);
