import fs from "node:fs";
import { describe, expect, it } from "vitest";

import guides from "./pl/guides.json";
import guidePaths from "./pl/paths.json";

const guideIds = [
  "koszt-aplikacji-mvp",
  "wdrozenie-ai-rag-rodo",
  "aplikacja-po-ai-produkcja",
  "wybor-wykonawcy-it",
  "optymalizacja-kosztow-chmury",
  "modernizacja-legacy-dlug",
  "weryfikacja-wykonawcy-roi-sla",
] as const;

const readGuide = (guideId: string) =>
  JSON.parse(fs.readFileSync(
    new URL(`pl/guides/${guideId}.json`, import.meta.url),
    "utf8",
  )) as {
    article: {
      date: string
      description: string
      faq: { answer: string, question: string }[]
      lead: string
      link?: string
      linkLabel?: string
      readingTime: string
      relatedGuides?: { articleId: string }[]
      updatedAt?: string
    }
    description: string
    title: string
  };

const readMarkdown = (guideId: string) =>
  fs.readFileSync(
    new URL(`pl/guides/${guideId}.md`, import.meta.url),
    "utf8",
  );

describe(
  "guides hub and reader copy",
  () => {
    it(
      "keeps the hub metadata and author labels inside the target ranges",
      () => {
        expect(guides.title.length)
          .toBeLessThanOrEqual(72);
        expect(guides.description.length)
          .toBeGreaterThanOrEqual(140);
        expect(guides.description.length)
          .toBeLessThanOrEqual(155);
        expect(guides.sections.article)
          .not.toHaveProperty("publishedLabel");
        expect(guides.sections.author.aboutLabel.length)
          .toBeGreaterThan(0);
        expect(guides.sections.relatedGuides)
          .not.toHaveProperty("items");
      },
    );

    it.each(guideIds)(
      "%s keeps unified metadata, updatedAt and three related guides",
      (guideId) => {
        const guide = readGuide(guideId);

        expect(guide.title.length)
          .toBeLessThanOrEqual(72);
        expect(guide.description.length)
          .toBeGreaterThanOrEqual(140);
        expect(guide.description.length)
          .toBeLessThanOrEqual(155);
        expect(guide.article.description)
          .toBe(guide.description);
        expect(guide.article.readingTime)
          .toMatch(/^1[01] min czytania$/u);
        expect(guide.article.updatedAt)
          .toMatch(/^\d{4}-\d{2}-\d{2}$/u);
        expect(guide.article)
          .not.toHaveProperty("link");
        expect(guide.article)
          .not.toHaveProperty("linkLabel");
        expect(guide.article.relatedGuides)
          .toHaveLength(3);

        const articlePaths = guidePaths.guideArticles as Record<string, string>;

        for (const item of guide.article.relatedGuides ?? []) {
          expect(articlePaths[item.articleId])
            .toBeTruthy();
        }
      },
    );

    it.each(guideIds)(
      "%s rewrites the double intro and keeps the body evergreen",
      (guideId) => {
        const markdown = readMarkdown(guideId);

        expect(markdown)
          .not.toContain("W tym przewodniku");
        expect(markdown)
          .not.toContain("Ten przewodnik napisałem");
        expect(markdown)
          .toMatch(/### Przykład:/u);
        expect(markdown)
          .toContain("/projekty#");
        expect(markdown)
          .toContain("/przewodniki/");
        expect(markdown)
          .not.toContain("2026");
        expect(markdown)
          .not.toMatch(/300–1 500|300–2 500/u);
        expect(markdown)
          .not.toMatch(/2–6 tygodni/u);
        expect(markdown)
          .not.toMatch(/od 5 000 zł netto(?!\/mies\.)/u);
      },
    );

    it(
      "keeps the MVP guide aligned with the catalog tiers",
      () => {
        const markdown = readMarkdown("koszt-aplikacji-mvp");

        expect(markdown)
          .toContain("12 000 – 18 000 zł");
        expect(markdown)
          .toContain("4–6 tygodni");
        expect(markdown)
          .toContain("55 000 – 78 000 zł");
        expect(markdown)
          .toContain("90 000+ zł");
        expect(markdown)
          .toContain("80–350 zł netto miesięcznie");
        expect(markdown)
          .toContain("1 500 – 3 000 zł netto miesięcznie");
      },
    );

    it(
      "keeps the AI guide timelines and OPEX tiers aligned",
      () => {
        const markdown = readMarkdown("wdrozenie-ai-rag-rodo");

        expect(markdown)
          .toContain("3–5 tygodni");
        expect(markdown)
          .toContain("100–500 zł netto/mies.");
        expect(markdown)
          .toContain("600–1 800 zł netto/mies.");
        expect(markdown)
          .toContain("Inspektorem Ochrony Danych (IOD)");
        expect(readGuide("wdrozenie-ai-rag-rodo").article.faq[4].answer)
          .toContain("inżynierów uczenia maszynowego (ML)");
      },
    );

    it(
      "keeps the post-AI guide Safe-Start credit and takeover tier",
      () => {
        const markdown = readMarkdown("aplikacja-po-ai-produkcja");

        expect(markdown)
          .toContain("100% kwoty za diagnozę odliczam");
        expect(markdown)
          .toContain("od 10 000 zł");
        expect(markdown)
          .toContain("od 35 000 zł");
        expect(markdown)
          .toContain("4–6 tygodni");
        expect(markdown)
          .toContain("reguły izolacji wierszy w bazie");
        expect(markdown)
          .toContain("automatycznych wdrożeń");
      },
    );

    it.each(guideIds)(
      "%s rewrites the JSON lead and answers its FAQ questions directly",
      (guideId) => {
        const guide = readGuide(guideId);

        expect(guide.article.lead)
          .not.toMatch(
            /W tym przewodniku|Ten przewodnik|2026|etapu discovery/u,
          );
        expect(guide.article.lead.length)
          .toBeGreaterThan(150);
        expect(guide.article.faq.length)
          .toBeGreaterThan(0);

        for (const faq of guide.article.faq) {
          expect(faq.question.length)
            .toBeGreaterThan(20);
          expect(faq.answer.length)
            .toBeGreaterThan(120);
        }
      },
    );

    it(
      "keeps the corrected FAQ answers factual",
      () => {
        const legacy = readGuide("modernizacja-legacy-dlug");
        const ai = readGuide("wdrozenie-ai-rag-rodo");
        const mvp = readGuide("koszt-aplikacji-mvp");
        const postAi = readGuide("aplikacja-po-ai-produkcja");
        const cloud = readGuide("optymalizacja-kosztow-chmury");

        expect(legacy.article.faq[2].answer)
          .toContain("bez przestoju");
        expect(legacy.article.faq[2].answer)
          .not.toContain("6 500");
        expect(ai.article.faq[3].answer)
          .toContain("1 200 zł");
        expect(ai.article.faq[3].answer)
          .toContain("9 000 zł");
        expect(ai.article.faq[3].answer)
          .toContain("20 000 zł");
        expect(ai.article.faq[4].answer)
          .toMatch(/^Nie –/u);
        expect(mvp.article.faq[3].answer)
          .toContain("35 000 zł");
        expect(mvp.article.faq[4].answer)
          .toContain("6 500");
        expect(postAi.article.faq[4].answer)
          .toContain("4 500 zł");
        expect(cloud.article.faq[2].answer)
          .toContain("wyceniam indywidualnie");
      },
    );
  },
);
