import { describe, expect, it } from "vitest";

import { buildProjectsSchema } from "./projects";

const baseUrl = "https://mileszko.pl";

describe(
  "projects schema",
  () => {
    it(
      "builds a CollectionPage with four SoftwareApplication entries and FAQPage",
      () => {
        const graph = buildProjectsSchema({
          baseUrl,
          description: "Opis strony projektów.",
          faqItems: [
            {
              answer: "Tak, pokazuję systemy na rozmowie.",
              question: "Czy mogę zobaczyć demo?",
            },
          ],
          path: "/projekty",
          projects: [
            {
              description: "Opis Quick Quote.",
              id: "quick-quote",
              image: "/projects/quick-quote.webp",
              name: "Quick Quote",
            },
            {
              description: "Opis Retrivis.",
              id: "retrivis",
              image: "/projects/retrivis.webp",
              liveUrl: "https://retrivis.com",
              name: "Retrivis",
            },
            {
              description: "Opis apetit.io.",
              id: "apetit-io",
              image: "/projects/apetit-io.webp",
              liveUrl: "https://apetitio.pl",
              name: "apetit.io",
            },
            {
              description: "Opis mileszko.pl.",
              id: "mileszko-pl",
              image: "/projects/mileszko-pl.webp",
              liveUrl: "https://mileszko.pl/wycena",
              name: "mileszko.pl",
            },
          ],
          title: "Case Studies IT",
        });
        const nodes = graph["@graph"] as unknown as Record<string, unknown>[];
        const collection = nodes.find(node => node["@type"] === "CollectionPage");
        const faq = nodes.find(node => node["@type"] === "FAQPage");
        const itemList = collection?.mainEntity as {
          itemListElement: {
            item: {
              name: string
              url: string
            }
            position: number
          }[]
        };

        expect(collection)
          .toBeDefined();
        expect(faq)
          .toBeDefined();
        expect(itemList.itemListElement)
          .toHaveLength(4);
        expect(itemList.itemListElement.map(element => element.item.name))
          .toEqual([
            "Quick Quote",
            "Retrivis",
            "apetit.io",
            "mileszko.pl",
          ]);
        expect(itemList.itemListElement[0]?.item.url)
          .toBe("https://mileszko.pl/projekty#quick-quote");
        expect(itemList.itemListElement[1]?.item.url)
          .toBe("https://retrivis.com");
        expect(JSON.stringify(graph))
          .not.toContain("BreadcrumbList");
      },
    );
  },
);
