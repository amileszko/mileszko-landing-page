import { describe, expect, it } from "vitest";

import { buildProjectsItemList } from "./projects";

const baseUrl = "https://mileszko.pl";

describe(
  "projects schema",
  () => {
    it(
      "builds CreativeWork items with case-study anchors and external live URLs",
      () => {
        const itemList = buildProjectsItemList({
          baseUrl,
          ownerId: "https://mileszko.pl/#owner",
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
        });
        const items = itemList.itemListElement as unknown as {
          item: {
            "@type": string
            "creator": { "@id": string }
            "image": string
            "name": string
            "sameAs"?: string
            "url": string
          }
          position: number
        }[];

        expect(items)
          .toHaveLength(4);
        expect(items.every(item => item.item["@type"] === "CreativeWork"))
          .toBe(true);
        expect(items.every(item =>
          item.item.creator["@id"] === "https://mileszko.pl/#owner"))
          .toBe(true);
        expect(items.map(item => item.item.name))
          .toEqual([
            "Quick Quote",
            "Retrivis",
            "apetit.io",
            "mileszko.pl",
          ]);
        expect(items[0]?.item.url)
          .toBe("https://mileszko.pl/projekty#quick-quote");
        expect(items[0]?.item.image)
          .toBe("https://mileszko.pl/projects/quick-quote.webp");
        expect(items[1]?.item.url)
          .toBe("https://retrivis.com");
        expect(items[1]?.item.sameAs)
          .toBe("https://retrivis.com");
        expect(items[3]?.item.url)
          .toBe("https://mileszko.pl/projekty#mileszko-pl");
        expect(items[3]?.item.sameAs)
          .toBeUndefined();
        expect(JSON.stringify(itemList))
          .not.toContain("SoftwareApplication");
      },
    );
  },
);
