import { describe, expect, it } from "vitest";

import serviceAdvisory from "./pl/serviceAdvisory.json";
import serviceAi from "./pl/serviceAi.json";
import serviceAudit from "./pl/serviceAudit.json";
import serviceMvp from "./pl/serviceMvp.json";
import serviceRescue from "./pl/serviceRescue.json";

const servicePages = [
  {
    description: serviceMvp.description,
    name: "MOD. 01",
    title: serviceMvp.title,
  },
  {
    description: serviceAi.description,
    name: "MOD. 02",
    title: serviceAi.title,
  },
  {
    description: serviceRescue.description,
    name: "MOD. 03",
    title: serviceRescue.title,
  },
  {
    description: serviceAudit.description,
    name: "MOD. 04",
    title: serviceAudit.title,
  },
  {
    description: serviceAdvisory.description,
    name: "MOD. 05",
    title: serviceAdvisory.title,
  },
];

describe(
  "service pillar copy",
  () => {
    it.each(servicePages)(
      "$name keeps the SERP metadata inside the target ranges",
      ({
        description,
        title,
      }) => {
        expect(title.length)
          .toBeLessThanOrEqual(72);
        expect(description.length)
          .toBeGreaterThanOrEqual(140);
        expect(description.length)
          .toBeLessThanOrEqual(155);
      },
    );

    it(
      "numbers the MVP stages 01–04 without legacy Etap 0 labels",
      () => {
        expect(serviceMvp.blueprint.stages)
          .toHaveLength(4);
        expect(serviceMvp.blueprint.stages.map(stage => stage.title))
          .toEqual([
            "Blueprint i makiety",
            "Fundament",
            "Kluczowe procesy",
            "Produkcja",
          ]);
        expect(serviceMvp.blueprint.stages.map(stage => stage.timeline))
          .toEqual([
            "3–5 dni",
            "1 tyg.",
            "1,5–2,5 tyg.",
            "1–1,5 tyg.",
          ]);
        expect(JSON.stringify(serviceMvp.blueprint))
          .not.toContain("Etap 0");
      },
    );

    it(
      "leads the AI case proof with Quick Quote and the enterprise track record",
      () => {
        expect(serviceAi.cases.items.map(item => item.title))
          .toEqual([
            "Quick Quote",
            "Retrivis",
          ]);
        expect(serviceAi.cases.trackRecord.description)
          .toContain("organizacji doradczo-technologicznej");
        expect(serviceAi.cases.trackRecord.description)
          .toContain("25-osobowym");
        expect(serviceAi.cases.trackRecord.description)
          .not.toMatch(/PwC|aveneo/u);
        expect(serviceAi.relatedGuides.items[2].articleId)
          .toBe("optymalizacja-kosztow-chmury");
      },
    );

    it(
      "keeps the audit proof at enterprise scale and offers an NDA path",
      () => {
        expect(serviceAudit.proof.metrics[2].value)
          .toBe("3×");
        expect(serviceAudit.proof.metrics[1].value)
          .toBe("40–80%");
        expect(serviceAudit.proof.patterns)
          .toHaveLength(3);
        expect(serviceAudit.proof.commercialNote)
          .toContain("50%");
        expect(serviceAudit.proof.commercialNote)
          .not.toMatch(/PwC|aveneo/u);
        expect(serviceAudit.dossier.items[0].number)
          .toContain("WNIOSKI");
        expect(serviceAudit.closing.ndaLead)
          .toContain("NDA");
        expect(serviceAudit.closing.ndaLabel.length)
          .toBeGreaterThan(0);
      },
    );

    it(
      "adds enterprise leadership proof and a calendar CTA to advisory",
      () => {
        expect(serviceAdvisory.trackRecord.description)
          .toContain("organizacji doradczo-technologicznej");
        expect(serviceAdvisory.trackRecord.description)
          .toContain("software house");
        expect(serviceAdvisory.trackRecord.description)
          .toContain("mentoring 6-osobowego zespołu");
        expect(serviceAdvisory.trackRecord.description)
          .not.toMatch(/PwC|aveneo/u);
        expect(serviceAdvisory.trackRecord.stack)
          .toEqual(expect.arrayContaining([
            "Python",
            "AWS / Azure / GCP",
          ]));
        expect(serviceAdvisory.relatedGuides.lead)
          .not.toContain("rekrutacji");
        expect(serviceAdvisory.closing.actions[2].target)
          .toBe("calendar");
      },
    );

    it(
      "qualifies the rescue diagnosis and modernization proof",
      () => {
        expect(serviceRescue.diagnosis.title)
          .toContain("48 h");
        expect(serviceRescue.hero.ledgerRows[0].label)
          .toContain("48 h");
        expect(serviceRescue.checklist.title)
          .toContain("najczęstszych");
        expect(serviceRescue.readiness.proof.metrics)
          .toEqual([
            "3× szybsze budowanie",
            "↓ 50% incydentów",
            "Migracje bez przestojów",
          ]);
        expect(serviceRescue.hero.ledgerRows[3].value)
          .toContain("etapowo");
        expect(JSON.stringify(serviceRescue))
          .not.toContain("w dni robocze");
        expect(serviceRescue.diagnosis.lead)
          .toContain("2 dni robocze (48 h)");
      },
    );

    it(
      "keeps all five titles on the same brand suffix",
      () => {
        for (const page of servicePages) {
          expect(page.title)
            .toMatch(/\| Amadeusz Mileszko$/);
          expect(page.title.length)
            .toBeGreaterThanOrEqual(52);
        }
      },
    );

    it(
      "keeps Retrivis and enterprise framing accurate and positive",
      () => {
        const retrivis = serviceAi.cases.items[1];
        const retrivisCopy = `${retrivis.solution} ${retrivis.effect}`;

        expect(serviceAi.cases.trackRecord.description)
          .toContain("bieżącej pracy");
        expect(serviceAi.cases.trackRecord.description)
          .not.toContain("wcześniejszej pracy");
        expect(retrivisCopy)
          .not.toMatch(/poza środowiskiem produkcyjnym|nie został wdrożony/u);
        expect(retrivisCopy.match(/AWS/g))
          .toHaveLength(1);
      },
    );

    it(
      "keeps the audit proof and advisory navigation cloud-open",
      () => {
        expect(serviceAudit.proof.title)
          .not.toContain("AWS");
        expect(serviceAudit.proof.lead)
          .not.toContain("AWS");
        expect(serviceAudit.dossier.items[2].description)
          .toContain("(OPEX)");
        expect(serviceAudit.situations.items[2].description)
          .toContain("(DPA)");
        expect(serviceAdvisory.relatedGuides.lead)
          .not.toContain("poradnik");
        expect(serviceAdvisory.relatedGuides.lead)
          .toContain("przewodniki");
        expect(serviceAdvisory.closing.actions[2].ctaLabel)
          .toBe(serviceMvp.closing.actions[2].ctaLabel);
      },
    );
  },
);
