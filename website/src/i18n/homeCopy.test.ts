import { describe, expect, it } from "vitest";

import home from "./pl/home.json";

const EMOJI_PATTERN = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

describe(
  "homepage v2 copy",
  () => {
    it(
      "defines the seven planned sections",
      () => {
        expect(Object.keys(home.sections))
          .toEqual([
            "hero",
            "pillars",
            "cases",
            "direct",
            "guides",
            "faq",
            "closing",
          ]);
      },
    );

    it(
      "keeps the strategic FAQ and closing actions complete",
      () => {
        expect(home.sections.faq.items)
          .toHaveLength(6);
        expect(home.sections.closing.actions)
          .toHaveLength(3);
        expect(home.sections.cases.items)
          .toHaveLength(4);
      },
    );

    it(
      "keeps the SERP metadata inside the target ranges",
      () => {
        expect(home.title.length)
          .toBeLessThanOrEqual(72);
        expect(home.description.length)
          .toBeGreaterThanOrEqual(140);
        expect(home.description.length)
          .toBeLessThanOrEqual(155);
      },
    );

    it(
      "reads the featured guide cards from the guideArticles source of truth",
      () => {
        expect(home.sections.guides)
          .not.toHaveProperty("items");
      },
    );

    it(
      "keeps the funnel inclusive, cloud-neutral and free of retired disclaimers",
      () => {
        expect(home.title)
          .toMatch(/\| Amadeusz Mileszko$/);
        expect(home.sections.pillars.title)
          .toContain("firm i startupów");
        expect(home.sections.pillars.title)
          .not.toContain("B2B");
        expect(home.sections.pillars.lead)
          .toContain("(RAG)");
        expect(home.sections.pillars.lead)
          .toContain("(DPA)");
        expect(home.sections.hero.cockpit.ctaLabel)
          .toContain("konfiguratorze");
        expect(home.sections.direct.recommendations.badges.join(" "))
          .not.toContain("AWS");
        expect(home.sections.cases.items[1].category)
          .not.toContain("AWS");
        expect(JSON.stringify(home.sections.cases.items[1]))
          .not.toMatch(/poza wdrożeniem produkcyjnym|nie został wdrożony/u);
        expect(JSON.stringify(home.sections.closing))
          .not.toContain("w dni robocze");
        expect(home.sections.faq.items[4].answer)
          .toContain("(DPA)");
      },
    );

    it(
      "frames availability openly and balances the mileszko.pl case card",
      () => {
        const mileszko = home.sections.cases.items[3];

        expect(home.sections.hero.kicker)
          .not.toMatch(/\b1 wolny termin/iu);
        expect(home.sections.hero.kicker)
          .toContain("OTWARTE TERMINY");
        expect(
          mileszko.problem.length +
          mileszko.solution.length +
          mileszko.effect.length,
        )
          .toBeGreaterThanOrEqual(520);
      },
    );

    it(
      "contains no emojis, legacy route references or retired copy",
      () => {
        const serialized = JSON.stringify(home.sections);

        expect(serialized)
          .not.toMatch(EMOJI_PATTERN);
        expect(serialized)
          .not.toContain("$t(paths:");
        expect(serialized)
          .not.toContain("Dostępny do współpracy");
        expect(serialized)
          .not.toContain("Dodaję nowe wpisy co tydzień");
      },
    );
  },
);
