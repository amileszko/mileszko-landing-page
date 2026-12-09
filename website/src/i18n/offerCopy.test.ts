import { describe, expect, it } from "vitest";

import offer from "./pl/offer.json";

describe(
  "offer hub copy",
  () => {
    it(
      "keeps the SERP metadata inside the target ranges",
      () => {
        expect(offer.title.length)
          .toBeLessThanOrEqual(72);
        expect(offer.description.length)
          .toBeGreaterThanOrEqual(140);
        expect(offer.description.length)
          .toBeLessThanOrEqual(155);
      },
    );

    it(
      "gives the H1 and section headings commercial search context",
      () => {
        expect(offer.sections.hero.title)
          .toContain("Oferta i cennik usług IT");
        expect(offer.sections.hero.title)
          .toContain("aplikacje webowe");
        expect(offer.sections.hero.title)
          .not.toContain("B2B");
        expect(offer.title)
          .toMatch(/\| Amadeusz Mileszko$/);
        expect(offer.sections.packages.title)
          .toContain("cennik usług IT");
        expect(offer.sections.comparison.title)
          .toContain("Porównanie modeli współpracy");
      },
    );

    it(
      "links the pricing decision to the production portfolio",
      () => {
        expect(offer.sections.packages.proofLabel.length)
          .toBeGreaterThan(0);
        expect(offer.sections.packages.proofLead)
          .toContain("wdrożenia");
      },
    );

    it(
      "explains ADR and the solo-delivery risk in plain Polish",
      () => {
        expect(offer.sections.comparison.soloRiskLead)
          .toContain("ADR");
        expect(offer.sections.comparison.soloRiskLead)
          .toContain("repozytorium");
        expect(offer.sections.comparison.soloRiskLabel.length)
          .toBeGreaterThan(0);
      },
    );

    it(
      "keeps the comparison matrix in first- and second-person voice",
      () => {
        const cells = offer.sections.comparison.rows.map(row => row.senior);
        const joined = cells.join(" ");

        expect(joined)
          .not.toContain("Ten sam architekt");
        expect(joined)
          .not.toContain("architekt korzysta");
        expect(new Set(cells.map(cell => cell.split(" ")[0])).size)
          .toBeGreaterThanOrEqual(6);
        expect(cells[2])
          .toContain("(DPA)");
        expect(cells[5])
          .toContain("(IaC)");
        expect(cells[7])
          .toContain("(CI/CD)");
        expect(JSON.stringify(offer))
          .not.toContain("w dni robocze");
        expect(offer.sections.closing.secondaryLabel)
          .not.toContain("Cal.com");
      },
    );
  },
);
