import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ApetitSchematic } from "./ApetitSchematic";
import { MileszkoSchematic } from "./MileszkoSchematic";
import { QuickQuoteSchematic } from "./QuickQuoteSchematic";
import { RetrivisSchematic } from "./RetrivisSchematic";

const schematics = [
  {
    Component: QuickQuoteSchematic,
    name: "Quick Quote",
    stack: "ElevenLabs STT",
  },
  {
    Component: RetrivisSchematic,
    name: "Retrivis",
    stack: "ECS Fargate",
  },
  {
    Component: ApetitSchematic,
    name: "apetit.io",
    stack: ".NET / C# REST API",
  },
  {
    Component: MileszkoSchematic,
    name: "mileszko.pl",
    stack: "Amazon SES",
  },
] as const;

describe(
  "project architecture schematics",
  () => {
    it.each(schematics)(
      "renders four accessible stages for $name",
      ({
        Component,
        stack,
      }) => {
        const html = renderToStaticMarkup(<Component />);

        expect(html.match(/data-stage=/g))
          .toHaveLength(4);
        expect(html.match(/<h3/g))
          .toHaveLength(4);
        expect(html)
          .toContain("<section");
        expect(html)
          .toContain("aria-label=");
        expect(html)
          .toContain("WEJŚCIE I INTERFEJS");
        expect(html)
          .toContain("API I BEZPIECZEŃSTWO");
        expect(html)
          .toContain("SILNIK I PRZETWARZANIE");
        expect(html)
          .toContain("DANE, WYNIK I UTRZYMANIE");
        expect(html)
          .toContain(stack);
      },
    );

    it(
      "keeps the Retrivis R&D module outside production",
      () => {
        const html = renderToStaticMarkup(<RetrivisSchematic />);

        expect(html)
          .toContain("MODUŁ R&amp;D (POZA PRODUKCJĄ)");
        expect(html)
          .toContain("Python");
        expect(html)
          .toContain("Qdrant");
      },
    );

    it(
      "shows both the QR/NFC flow and the .NET + React stack for apetit.io",
      () => {
        const html = renderToStaticMarkup(<ApetitSchematic />);

        expect(html)
          .toContain("QR");
        expect(html)
          .toContain("React Web App");
        expect(html)
          .toContain(".NET / C# REST API");
      },
    );
  },
);
