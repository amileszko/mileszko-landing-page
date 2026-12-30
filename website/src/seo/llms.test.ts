import fs from "node:fs";
import { describe, expect, it } from "vitest";

import {
  getServicePublicPath,
  servicesCatalog,
} from "../constants/servicesCatalog";
import aboutMe from "../i18n/pl/aboutMe.json";
import configurator from "../i18n/pl/configurator.json";
import contact from "../i18n/pl/contact.json";
import guides from "../i18n/pl/guides.json";
import navigation from "../i18n/pl/navigation.json";
import offer from "../i18n/pl/offer.json";
import paths from "../i18n/pl/paths.json";
import projects from "../i18n/pl/projects.json";
import { buildLlmsFullTxt, buildLlmsTxt } from "./llms";
import { buildLlmsContent, type LlmsSourceData } from "./llmsContent";

const EMOJI_PATTERN = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

const guidesDirectory = new URL(
  "../i18n/pl/guides/",
  import.meta.url,
);

const guideArticles: LlmsSourceData["guideArticles"] = Object.fromEntries(
  fs.readdirSync(guidesDirectory)
    .filter(fileName => fileName.endsWith(".json"))
    .map(fileName => [
      fileName.replace(/\.json$/, ""),
      JSON.parse(fs.readFileSync(
        new URL(
          fileName,
          guidesDirectory,
        ),
        "utf8",
      )) as LlmsSourceData["guideArticles"][string],
    ]),
);

const source: LlmsSourceData = {
  aboutMe,
  configurator,
  contact,
  guideArticles,
  guides,
  navigation,
  offer,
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
        expect(content.services[0]?.url)
          .toContain("/uslugi/budowa-aplikacji-mvp");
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
      "features all four named flagship cases",
      () => {
        expect(content.featuredCaseStudies.map(caseStudy => caseStudy.title))
          .toEqual([
            "Quick Quote",
            "Retrivis",
            "apetit.io",
            "mileszko.pl",
          ]);
        expect(content.caseStudies)
          .toHaveLength(4);
      },
    );

    it(
      "orders guides newest first and strips emojis from source copy",
      () => {
        expect(content.guides)
          .toHaveLength(7);
        expect(content.guides[0]?.url)
          .toBe(`${hostName}${paths.guideArticles["koszt-aplikacji-mvp"]}`);
        expect(new Set(content.guides.map(guide => guide.url)).size)
          .toBe(7);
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
          .toBeLessThanOrEqual(440);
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
          .toContain("## Profil, oferta i realizacje");
        expect(llmsTxt)
          .toContain("## Przewodniki decyzyjne");
        expect(llmsTxt)
          .toContain("## Bezpieczny start i gwarancje");
        expect(llmsTxt)
          .toContain("## Kontakt i rezerwacja");
        expect(llmsTxt)
          .toContain("## Profile zewnętrzne");
        expect(llmsTxt)
          .toContain("## Weryfikacja i kwalifikacje");
        expect(llmsTxt)
          .toContain(paths.github);
        expect(llmsTxt)
          .toContain(paths.linkedin);
        expect(llmsTxt)
          .toContain(paths.linkedinCompany);
        expect(llmsTxt)
          .toContain(paths.clutch);
        expect(llmsTxt)
          .toContain(paths.aleo);
        expect(llmsTxt)
          .toContain("Bezpieczny start: Blueprint: architektura i makiety");
        expect(llmsTxt)
          .toContain("Pełna wersja: [llms-full.txt]");
        expect(llmsTxt)
          .toContain("NIP: 2810095737");
        expect(llmsTxt)
          .toContain("/oferta");
        expect(llmsTxt)
          .toContain("/projekty");
        expect(llmsTxt)
          .toContain("/przewodniki");
        const mvp = servicesCatalog[0];

        expect(llmsTxt)
          .toContain(`- [${mvp.name}](${hostName}${getServicePublicPath(mvp)}): ${mvp.priceFromLabel} –`);
        expect(llmsTxt)
          .not.toContain("undefined");
        expect(llmsTxt)
          .not.toContain(`${hostName}/profil`);
        expect(llmsTxt)
          .not.toContain("**TL;DR:**");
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
          .toHaveLength(22);
        expect(llmsFullTxt)
          .toContain("**Cena:** od 8\u{00A0}000\u{00A0}zł\u{00A0}netto");
        expect(llmsFullTxt)
          .toContain("**Bezpieczny start:**");
        expect(llmsFullTxt)
          .toContain("**Poziomy:**");
        expect(llmsFullTxt)
          .toContain("**Problem:**");
        expect(llmsFullTxt)
          .toContain("**Co zrobiłem:**");
        expect(llmsFullTxt)
          .toContain("**TL;DR:**");
        expect(llmsFullTxt)
          .toContain("## Profile zewnętrzne");
        expect(llmsFullTxt)
          .toContain(paths.clutch);
        expect(llmsFullTxt)
          .toContain("**FAQ:**");
        expect(llmsFullTxt)
          .toContain("Budżet:");
        expect(llmsFullTxt)
          .not.toContain("undefined");
        expect(llmsFullTxt)
          .not.toMatch(EMOJI_PATTERN);
      },
    );
  },
);
