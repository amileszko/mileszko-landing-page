import { describe, expect, it } from "vitest";

import { buildContactSchema } from "./contact";

const baseUrl = "https://mileszko.pl";

describe(
  "contact schema",
  () => {
    it(
      "builds ContactPage referencing the business + FAQPage without duplicating breadcrumb",
      () => {
        const graph = buildContactSchema({
          baseUrl,
          description: "Opis strony kontaktowej.",
          faqItems: [
            {
              answer: "Odpowiadam w ciągu 24 godzin w dni robocze.",
              question: "Jak szybko odpowiadasz?",
            },
          ],
          inLanguage: "pl",
          path: "/kontakt",
          title: "Kontakt",
        });
        const nodes = graph["@graph"] as unknown as Record<string, unknown>[];
        const contactPage = nodes.find(node => node["@type"] === "ContactPage") as {
          about: { "@id": string }
          mainEntity: { "@id": string }
          name: string
          url: string
        };
        const faq = nodes.find(node => node["@type"] === "FAQPage");

        expect(contactPage)
          .toBeDefined();
        expect(contactPage.url)
          .toBe("https://mileszko.pl/kontakt");
        expect(contactPage.about)
          .toEqual({ "@id": "https://mileszko.pl/#business" });
        expect(contactPage.mainEntity)
          .toEqual({ "@id": "https://mileszko.pl/#business" });
        expect(faq)
          .toBeDefined();
        expect(JSON.stringify(graph))
          .not.toContain("BreadcrumbList");
      },
    );
  },
);
