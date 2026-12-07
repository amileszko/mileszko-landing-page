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
