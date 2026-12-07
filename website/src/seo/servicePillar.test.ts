import { describe, expect, it } from "vitest";

import { servicesById } from "../constants/servicesCatalog";
import { buildServicePillarSchema } from "./servicePillar";

const baseUrl = "https://mileszko.pl";

describe(
  "service pillar schema",
  () => {
    it(
      "builds Service, FAQPage and BreadcrumbList nodes",
      () => {
        const graph = buildServicePillarSchema({
          baseUrl,
          faqItems: [
            {
              answer: "Tak, zaczynamy od Blueprintu.",
              question: "Czy mogę zacząć bez makiety?",
            },
          ],
          homeLabel: "Strona główna",
          offerLabel: "Oferta",
          offerPath: "/oferta",
          serviceId: "mvp",
        });
        const nodes = graph["@graph"] as unknown as Record<string, unknown>[];
        const service = nodes.find(node => node["@type"] === "Service");
        const faq = nodes.find(node => node["@type"] === "FAQPage");
        const breadcrumb = nodes.find(node => node["@type"] === "BreadcrumbList");
        const serviceDefinition = servicesById.mvp;

        expect(service)
          .toMatchObject({
            name: serviceDefinition.name,
            offers: {
              "@type": "Offer",
              "priceCurrency": "PLN",
            },
            provider: { "@id": "https://mileszko.pl/#business" },
            url: "https://mileszko.pl/uslugi/budowa-aplikacji-mvp",
          });
        expect(faq)
          .toBeDefined();
        expect(breadcrumb)
          .toBeDefined();
        const breadcrumbItems = (breadcrumb as {
          itemListElement: { name: string }[]
        }).itemListElement;

        expect(breadcrumbItems.map(item => item.name))
          .toEqual([
            "Strona główna",
            "Oferta",
            serviceDefinition.name,
          ]);
        expect(JSON.stringify(graph))
          .toContain("Czy mogę zacząć bez makiety?");
        expect(JSON.stringify(graph))
          .toContain("Strona główna");
      },
    );

    it(
      "can omit the breadcrumb when the global page graph already supplies it",
      () => {
        const graph = buildServicePillarSchema({
          baseUrl,
          faqItems: [],
          homeLabel: "Strona główna",
          includeBreadcrumb: false,
          offerLabel: "Oferta",
          offerPath: "/oferta",
          serviceId: "mvp",
        });
        const nodes = graph["@graph"] as unknown as Record<string, unknown>[];

        expect(nodes.some(node => node["@type"] === "BreadcrumbList"))
          .toBe(false);
      },
    );
  },
);
