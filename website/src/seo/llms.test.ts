import fs from "node:fs";
import { describe, expect, it } from "vitest";

import {
  getServicePublicPath,
  servicesCatalog,
} from "../constants/servicesCatalog";
import aboutMe from "../i18n/pl/aboutMe.json";
import configurator from "../i18n/pl/configurator.json";
import contact from "../i18n/pl/contact.json";
import navigation from "../i18n/pl/navigation.json";
import paths from "../i18n/pl/paths.json";
import projects from "../i18n/pl/projects.json";
import { buildLlmsFullTxt, buildLlmsTxt } from "./llms";
import { buildLlmsContent, type LlmsSourceData } from "./llmsContent";

const EMOJI_PATTERN = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

const articlesDirectory = new URL(
  "../i18n/pl/articles/",
  import.meta.url,
);

const articles: LlmsSourceData["articles"] = Object.fromEntries(
  fs.readdirSync(articlesDirectory)
    .filter(fileName => fileName.endsWith(".json"))
    .map(fileName => [
      fileName.replace(/\.json$/, ""),
      JSON.parse(fs.readFileSync(
        new URL(
          fileName,
          articlesDirectory,
        ),
        "utf8",
      )) as LlmsSourceData["articles"][string],
    ]),
);

const source: LlmsSourceData = {
  aboutMe,
  articles,
  configurator,
  contact,
  navigation,
  paths,
  projects,
};

const hostName = "https://mileszko.pl";
const content = buildLlmsContent(
  source,
  hostName,
);

describe(
  "llms.txt content",
  () => {
    it(
      "lists the five service pillars with catalog prices",
      () => {
        expect(content.services.map(service => service.title))
          .toEqual(servicesCatalog.map(service => service.name));
        expect(content.services.map(service => service.price))
          .toEqual(servicesCatalog.map(service => service.priceFromLabel));
        expect(content.services.map(service => service.url))
          .toEqual(servicesCatalog.map(service =>
            `${hostName}${getServicePublicPath(service)}`));
        expect(content.services.every(service => !service.url.includes("/uslugi/")))
          .toBe(true);
      },
    );

    it(
      "lists the live configurator page",
      () => {
        expect(content.pages.map(page => page.url))
          .toContain(`${hostName}${paths.pricingConfigurator}`);
      },
    );

    it(
      "features four named cases while keeping all nine in the full document",
      () => {
        expect(content.featuredCaseStudies.map(caseStudy => caseStudy.title))
          .toEqual([
            "Retrivis – SaaS Chatbot AI",
            "apetit.io – SaaS QR Ordering",
            "Refaktoryzacja systemu produkcyjnego (NDA)",
            "Platforma cashback dla B2B/retail (NDA)",
          ]);
        expect(content.caseStudies)
          .toHaveLength(9);
      },
    );

    it(
      "orders guides newest first and strips emojis from source copy",
      () => {
        expect(content.guides)
          .toHaveLength(15);
        expect(content.guides[0]?.url)
          .toBe(`${hostName}${paths.articles["15-08-11-2025"]}`);
        expect(new Set(content.guides.map(guide => guide.url)).size)
          .toBe(15);
        expect([
          ...content.caseStudies,
          ...content.guides,
          ...content.services,
        ].map(item => item.title)
          .filter(title => EMOJI_PATTERN.test(title)))
          .toEqual([]);
      },
    );

    it(
      "keeps the entity summary concise",
      () => {
        expect(content.entitySummary.length)
          .toBeLessThanOrEqual(420);
      },
    );
  },
);

describe(
  "llms document rendering",
  () => {
    it(
      "renders a compact llms.txt with all sections",
      () => {
        const llmsTxt = buildLlmsTxt(content);

        expect(llmsTxt.startsWith("# Amadeusz Mileszko\n\n> "))
          .toBe(true);
        expect(llmsTxt)
          .toContain("## Zakres usług");
        expect(llmsTxt)
          .toContain("## Wybrane realizacje");
        expect(llmsTxt)
          .toContain("## Profil i kontakt");
        expect(llmsTxt)
          .toContain("## Przewodniki techniczne");
        const mvp = servicesCatalog[0];

        expect(llmsTxt)
          .toContain(`- [${mvp.name}](${hostName}${getServicePublicPath(mvp)}): ${mvp.priceFromLabel} —`);
        expect(llmsTxt)
          .not.toContain("undefined");
        expect(llmsTxt)
          .not.toMatch(EMOJI_PATTERN);
        expect(llmsTxt.endsWith("\n"))
          .toBe(true);
      },
    );

    it(
      "renders the expanded llms-full.txt with every entry",
      () => {
        const llmsFullTxt = buildLlmsFullTxt(content);

        expect(llmsFullTxt.match(/^### /gm))
          .toHaveLength(32);
        expect(llmsFullTxt)
          .toContain("**Cena:** od 35 000 zł netto");
        expect(llmsFullTxt)
          .toContain("**Bezpieczny start:**");
        expect(llmsFullTxt)
          .toContain("**Poziomy:**");
        expect(llmsFullTxt)
          .toContain("**Problem:**");
        expect(llmsFullTxt)
          .toContain("**Co zrobiłem:**");
        expect(llmsFullTxt)
          .not.toContain("undefined");
        expect(llmsFullTxt)
          .not.toMatch(EMOJI_PATTERN);
      },
    );
  },
);
