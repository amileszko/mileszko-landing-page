import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const localeRoot = path.join(root, "website/src/i18n/pl");
const guidesRoot = path.join(localeRoot, "guides");

const walk = (directory: string): string[] => fs.readdirSync(
  directory,
  { withFileTypes: true },
)
  .flatMap(entry => entry.isDirectory() ?
    walk(path.join(directory, entry.name)) :
    path.join(directory, entry.name));

const localeFiles = walk(localeRoot)
  .filter(file => /\.(?:json|md)$/u.test(file));
const contentFiles = [
  ...localeFiles,
  path.join(root, "website/src/constants/servicesCatalog.json"),
  path.join(root, "api/src/configurator/catalog.pl.json"),
  path.join(root, "api/src/emails/i18n/pl.json"),
  path.join(root, "website/src/seo/llmsCopy.ts"),
];

const readFile = (file: string): string => fs.readFileSync(
  file,
  "utf8",
);

const countOccurrences = (text: string, pattern: RegExp): number =>
  text.match(pattern)?.length ?? 0;

const readJson = (file: string): unknown => JSON.parse(readFile(file));

const indexablePages = [
  "home.json",
  "offer.json",
  "configurator.json",
  "aboutMe.json",
  "contact.json",
  "projects.json",
  "guides.json",
  "serviceMvp.json",
  "serviceAi.json",
  "serviceRescue.json",
  "serviceAudit.json",
  "serviceAdvisory.json",
].map(file => path.join(localeRoot, file));

const guideJsonFiles = fs.readdirSync(guidesRoot)
  .filter(file => file.endsWith(".json"))
  .map(file => path.join(guidesRoot, file));

describe(
  "editorial consistency across the Polish corpus",
  () => {
    it(
      "contains no leaked workflow tokens or retired disclaimers",
      () => {
        const banned = [
          "(100% credit)",
          "7 lat modernizacji",
          "wcześniejszej pracy zawodowej w PwC",
          "wcześniejszej pracy",
          "2024–obecnie",
          "poza produkcją",
          "poza wdrożeniem produkcyjnym",
          "poza środowiskiem produkcyjnym",
          "nie został wdrożony produkcyjnie",
          "etapu discovery",
          "W tym przewodniku",
          "| mileszko.pl",
        ];

        for (const file of contentFiles) {
          const text = readFile(file);

          for (const term of banned) {
            expect(
              text,
              `${path.relative(root, file)} contains banned term: ${term}`,
            )
              .not.toContain(term);
          }
        }
      },
    );

    it(
      "keeps employer names off every public surface",
      () => {
        const publicFiles = contentFiles.filter(file =>
          !file.endsWith("profile.json"));

        for (const file of publicFiles) {
          expect(
            readFile(file),
            `${path.relative(root, file)} employer name`,
          )
            .not.toMatch(/\b(?:PwC|aveneo)\b/iu);
        }
      },
    );

    it(
      "bans single-slot scarcity and stack-locked narrative titles",
      () => {
        const stackLocked = [
          "programisty .NET",
          "inżyniera .NET",
          "Senior .NET Developer",
          "opartych na .NET i React",
          "w .NET, Node.js oraz React",
        ];

        for (const file of contentFiles) {
          const text = readFile(file);

          expect(
            text,
            `${path.relative(root, file)} single-slot scarcity`,
          )
            .not.toMatch(/\b1 wolny termin/iu);

          for (const phrase of stackLocked) {
            expect(
              text,
              `${path.relative(root, file)} stack-locked phrase: ${phrase}`,
            )
              .not.toContain(phrase);
          }
        }
      },
    );

    it(
      "keeps 9 lat as the sole public tenure metric",
      () => {
        for (const file of contentFiles) {
          expect(
            readFile(file),
            `${path.relative(root, file)} competing tenure`,
          )
            .not.toMatch(/\b(?:prawie\s+)?7\s+lat/iu);
          expect(
            readFile(file),
            `${path.relative(root, file)} sub-tenure parenthetical`,
          )
            .not.toContain("6 lat 10 miesięcy");
        }
      },
    );

    it(
      "keeps every indexable title and description in range",
      () => {
        for (const file of [
          ...indexablePages,
          ...guideJsonFiles,
        ]) {
          const page = readJson(file) as { description: string, title: string };

          expect(
            page.title.length,
            `${path.relative(root, file)} title`,
          )
            .toBeLessThanOrEqual(72);
          expect(
            page.title,
            `${path.relative(root, file)} title suffix`,
          )
            .toMatch(/\| (?:Amadeusz )?Mileszko$/u);
          expect(
            page.description.length,
            `${path.relative(root, file)} description`,
          )
            .toBeGreaterThanOrEqual(140);
          expect(
            page.description.length,
            `${path.relative(root, file)} description`,
          )
            .toBeLessThanOrEqual(155);
        }
      },
    );

    it(
      "keeps the configurator explainers free of the old template",
      () => {
        const catalog = readJson(
          path.join(root, "api/src/configurator/catalog.pl.json"),
        ) as {
          tracks: Record<string, {
            fields: Record<string, {
              options?: { explainer?: string }[]
            }>
          }>
        };
        const explainers = Object.values(catalog.tracks)
          .flatMap(track => Object.values(track.fields))
          .flatMap(field => field.options ?? [])
          .map(option => option.explainer ?? "")
          .join(" ");

        expect(countOccurrences(explainers, /Wybierz (?:ten|tę)\b/gu))
          .toBeLessThanOrEqual(4);
      },
    );

    it(
      "keeps umbrella surfaces within the keyword budget",
      () => {
        const umbrellaFiles = contentFiles.filter(file =>
          !/privacyPolicy|cookiesPolicy|profile\.json|projects\.json/u
            .test(file));
        const corpus = umbrellaFiles
          .map(file => readFile(file))
          .join(" ");

        expect(countOccurrences(corpus, /AWS/gu))
          .toBeLessThanOrEqual(45);
        expect(countOccurrences(corpus, /B2B/gu))
          .toBeLessThanOrEqual(38);
        expect(countOccurrences(corpus, /w dni robocze/gu))
          .toBe(0);
        expect(countOccurrences(corpus, /dzień robocz/gu))
          .toBeLessThanOrEqual(36);

        for (const file of umbrellaFiles) {
          expect(
            countOccurrences(readFile(file), /dzień robocz/gu),
            `${path.relative(root, file)} business-day mentions`,
          )
            .toBeLessThanOrEqual(6);
        }
      },
    );

    it(
      "pairs RAG and DPA where the offer and AI guide promise them",
      () => {
        const requiredFiles = [
          path.join(root, "website/src/constants/servicesCatalog.json"),
          path.join(localeRoot, "home.json"),
          path.join(localeRoot, "offer.json"),
          path.join(localeRoot, "serviceAi.json"),
          path.join(guidesRoot, "wdrozenie-ai-rag-rodo.json"),
          path.join(guidesRoot, "wdrozenie-ai-rag-rodo.md"),
        ];

        for (const file of requiredFiles) {
          const text = readFile(file);

          expect(text, `${path.relative(root, file)} RAG`)
            .toContain("RAG");
          expect(text, `${path.relative(root, file)} DPA`)
            .toContain("DPA");
        }
      },
    );

    it(
      "keeps cloud positioning provider-open where capability is described",
      () => {
        for (const file of [
          "aboutMe.json",
          "projects.json",
          "profile.json",
          "serviceMvp.json",
          "serviceRescue.json",
          "serviceAudit.json",
          "serviceAdvisory.json",
          "guides.json",
        ]) {
          const text = readFile(path.join(localeRoot, file));

          expect(text, `${file} Azure`)
            .toContain("Azure");
          expect(text, `${file} GCP`)
            .toContain("GCP");
        }
      },
    );

    it(
      "keeps the AWS certificate out of homepage trust badges",
      () => {
        const home = readJson(
          path.join(localeRoot, "home.json"),
        ) as {
          sections: {
            direct: {
              recommendations: { badges: string[] }
            }
          }
        };

        expect(home.sections.direct.recommendations.badges.join(" "))
          .not.toContain("Certyfikat AWS");
      },
    );

    it(
      "keeps arrow glyphs out of the copy",
      () => {
        const arrowAtEnd = /[→↗←]\s*$/u;

        const walk = (value: unknown): string[] => {
          if (typeof value === "string") {
            return arrowAtEnd.test(value) ? [value] : [];
          }
          if (Array.isArray(value)) {
            return value.flatMap(walk);
          }
          if (value && typeof value === "object") {
            return Object.values(value).flatMap(walk);
          }
          return [];
        };

        const offenders = contentFiles
          .filter(file => file.endsWith(".json"))
          .flatMap(file => walk(readJson(file))
            .map(value => `${path.basename(file)}: ${value}`));

        // arrows belong to ActionLabel/ActionArrow or the email template,
        // never to the copy
        expect(offenders).toEqual([]);
      },
    );

    it(
      "uses one myślnik glyph across the copy",
      () => {
        const extraFiles = [
          path.join(root, "website/src/constants/businessProfile.json"),
          path.join(root, "website/src/constants/projectSchematics.json"),
        ];

        const dashFiles = [
          ...contentFiles.filter(file => /\.(?:json|md|ts)$/u.test(file)),
          ...extraFiles,
        ];

        // PWN (Wolański): pick one character for the myślnik and keep it for
        // the whole publication. The site standard is the półpauza, spaced.
        //
        // Ranges: money and dates are written with spaces (they carry their
        // own thousand separators or dots), short counts stay tight - that
        // matches formatOptionPriceLabel in the configurator engine. PWN
        // permits both forms as long as the choice is deliberate.
        const emDash = dashFiles.filter(file => readFile(file).includes("—"));
        expect(emDash.map(file => path.basename(file))).toEqual([]);
      },
    );
  },
);
