import { describe, expect, it } from "vitest";

import { servicesById } from "../constants/servicesCatalog";
import { buildServicePillarEntities } from "./servicePillar";

const baseUrl = "https://mileszko.pl";

describe(
  "service pillar schema",
  () => {
    it(
      "builds Service and FAQPage nodes for a project-priced pillar",
      () => {
        const {
          faq,
          service,
        } = buildServicePillarEntities({
          baseUrl,
          faqItems: [
            {
              answer: "Tak, zaczynamy od Blueprintu.",
              question: "Czy mogę zacząć bez makiety?",
            },
          ],
          serviceId: "mvp",
        });
        const serviceDefinition = servicesById.mvp;

        expect(service)
          .toMatchObject({
            "@type": "Service",
            "name": serviceDefinition.name,
            "offers": {
              "@type": "Offer",
              "priceCurrency": "PLN",
              "priceSpecification": {
                "@type": "PriceSpecification",
                "minPrice": serviceDefinition.priceFrom.value,
              },
            },
            "provider": { "@id": "https://mileszko.pl/#business" },
            "url": "https://mileszko.pl/uslugi/budowa-aplikacji-mvp",
          });
        expect(faq["@type"])
          .toBe("FAQPage");
        expect(JSON.stringify(faq))
          .toContain("Czy mogę zacząć bez makiety?");
      },
    );

    it(
      "marks the monthly advisory retainer with a unit price specification",
      () => {
        const { service } = buildServicePillarEntities({
          baseUrl,
          faqItems: [],
          serviceId: "advisory",
        });

        expect(service.offers)
          .toMatchObject({
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              "minPrice": servicesById.advisory.priceFrom.value,
              "unitCode": "MON",
            },
          });
      },
    );
  },
);
