import { describe, expect, it } from "vitest";

import { extractGuideHeadings } from "./MarkdownArticle";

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
