import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { extractGuideHeadings, MarkdownArticle } from "./MarkdownArticle";

vi.mock(
  "react-i18next",
  () => ({
    useTranslation: () => ({
      t: (key: string) => `translated:${key}`,
    }),
  }),
);

vi.mock(
  "vike-react/usePageContext",
  () => ({
    usePageContext: () => ({ locale: "pl" }),
  }),
);

const markdown = [
  "# Tytuł główny",
  "",
  "Akapit z **pogrubieniem**, *kursywą* i [linkiem wewnętrznym](/oferta).",
  "",
  "## Sekcja z linkiem zewnętrznym",
  "",
  "[Zewnętrzny](https://example.com) i `kod`.",
  "",
  "### Podsekcja",
  "",
  "> Cytat blokowy",
  "",
  "- Pierwsza pozycja",
  "- Druga pozycja",
  "",
  "1. Krok pierwszy",
  "2. Krok drugi",
  "",
  "#### Czwarty poziom",
  "",
  "| Kolumna A | Kolumna B |",
  "| --- | --- |",
  "| Wartość 1 | Wartość 2 |",
  "",
  "---",
  "",
  "```",
  "## Nagłówek w bloku kodu",
  "```",
].join("\n");

describe(
  "guide heading extraction",
  () => {
    it(
      "creates stable Polish slugs and unique duplicate ids",
      () => {
        const headings = extractGuideHeadings([
          "# Poziom pierwszy jest ignorowany",
          "## Co wpływa na cenę aplikacji?",
          "### Kod źródłowy i RODO",
          "## Test",
          "## Test",
          "```",
          "## Nagłówek w bloku kodu",
          "```",
        ].join("\n"));

        expect(headings.map(heading => heading.id))
          .toEqual([
            "co-wplywa-na-cene-aplikacji",
            "kod-zrodlowy-i-rodo",
            "test",
            "test-2",
          ]);
        expect(headings.map(heading => heading.level))
          .toEqual([
            2,
            3,
            2,
            2,
          ]);
      },
    );
  },
);

describe(
  "MarkdownArticle",
  () => {
    it(
      "renders every supported markdown element",
      () => {
        const html = renderToStaticMarkup(
          <MarkdownArticle markdown={markdown} />,
        );

        expect(html)
          .toMatchSnapshot();
        expect(html)
          .toContain("translated:common:markdown.table");
        expect(html)
          .toContain("translated:common:markdown.tableHint");
        expect(html)
          .toContain("noopener noreferrer");
        expect(html)
          .toContain("_blank");
        expect(html)
          .not.toContain("Nagłówek w bloku kodu</h2>");
      },
    );

    it(
      "applies custom class names and forwards article props",
      () => {
        const html = renderToStaticMarkup(
          <MarkdownArticle
            aria-label="Artykuł"
            className="mx-auto"
            markdown={markdown}
          />,
        );

        expect(html)
          .toContain("aria-label=\"Artykuł\"");
        expect(html)
          .toContain("mx-auto");
      },
    );
  },
);
