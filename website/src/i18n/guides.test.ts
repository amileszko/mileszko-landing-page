import fs from "node:fs";
import { describe, expect, it } from "vitest";

import { parseConfiguratorQuery } from "../features/configurator";

interface ExpectedState {
  field?: string
  t: string
  value?: string
}

interface GuideMetadata {
  article: {
    cta: {
      href: string
    }
  }
}

const expectedStates: Record<string, ExpectedState> = {
  "aplikacja-po-ai-produkcja": { t: "rescue" },
  "koszt-aplikacji-mvp": { t: "mvp" },
  "modernizacja-legacy-dlug": {
    field: "origin",
    t: "rescue",
    value: "legacy_app",
  },
  "optymalizacja-kosztow-chmury": {
    field: "purpose",
    t: "audit",
    value: "cost_opt",
  },
  "wdrozenie-ai-rag-rodo": { t: "ai" },
  "weryfikacja-wykonawcy-roi-sla": {
    field: "purpose",
    t: "audit",
    value: "vendor_verify",
  },
  "wybor-wykonawcy-it": { t: "advisory" },
};

const guidesDirectory = new URL("pl/guides/", import.meta.url);

const guides = Object.fromEntries(
  fs.readdirSync(guidesDirectory)
    .filter(fileName => fileName.endsWith(".json"))
    .map((fileName) => {
      const guideId = fileName.replace(/\.json$/u, "");

      return [
        guideId,
        JSON.parse(fs.readFileSync(
          new URL(fileName, guidesDirectory),
          "utf8",
        )) as GuideMetadata,
      ];
    }),
);

describe(
  "guide configurator deep links",
  () => {
    it(
      "resolves every guide CTA to its expected configurator track and option",
      () => {
        for (const [
          guideId,
          expected,
        ] of Object.entries(expectedStates)) {
          const href = guides[guideId].article.cta.href;

          expect(href.startsWith("/wycena?"))
            .toBe(true);

          const state = parseConfiguratorQuery(href.slice(href.indexOf("?") + 1)) as
            Record<string, unknown> | undefined;

          expect(state, guideId)
            .toBeDefined();
          expect(state?.t, guideId)
            .toBe(expected.t);

          if (expected.field) {
            expect(state?.[expected.field], guideId)
              .toBe(expected.value);
          }
        }
      },
    );

    it(
      "uses an explicit configurator target for every guide",
      () => {
        for (const [
          guideId,
          guide,
        ] of Object.entries(guides)) {
          expect(guide.article.cta.href, guideId)
            .toMatch(/^\/wycena\?t=/u);
        }
      },
    );
    it(
      "links every service related guide to an existing guide path",
      () => {
        const paths = JSON.parse(fs.readFileSync(
          new URL("pl/paths.json", import.meta.url),
          "utf8",
        )) as { guideArticles: Record<string, string> };
        const i18nDirectory = new URL("pl/", import.meta.url);
        const serviceFiles = fs.readdirSync(i18nDirectory)
          .filter(fileName => /^service.*\.json$/u.test(fileName));

        expect(serviceFiles.length)
          .toBeGreaterThan(0);

        for (const fileName of serviceFiles) {
          const service = JSON.parse(fs.readFileSync(
            new URL(fileName, i18nDirectory),
            "utf8",
          )) as { relatedGuides?: { items: { articleId: string }[] } };

          for (const item of service.relatedGuides?.items ?? []) {
            expect(paths.guideArticles[item.articleId], `${fileName}: ${item.articleId}`)
              .toBeTruthy();
          }
        }
      },
    );
  },
);
