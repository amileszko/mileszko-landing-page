import { describe, expect, it } from "vitest";

import {
  buildOfferCatalogSchema,
  buildServiceSchema,
  type OfferCatalogItem,
} from "../seo/schema";
import { type Money } from "../utils/moneyUtils";
import {
  getServiceById,
  getServicePublicPath,
  type ServiceId,
  servicesById,
  servicesCatalog,
} from "./servicesCatalog";

const baseUrl = "https://mileszko.pl";
const providerId = `${baseUrl}/#business`;

const digitsOnly = (value: string): string => value.replaceAll(/[^\d]/g, "");

const expectPriceLabel = (
  label: string,
  price: Money,
  billing: "monthly" | "project",
  isFromPrice: boolean,
): void => {
  expect(digitsOnly(label))
    .toBe(String(price.value));
  expect(label)
    .toMatch(/^(?:od )?\d{1,3}(?: \d{3})* \S+(?:\/mies\.)? netto$/);
  expect(label.includes("/mies."))
    .toBe(billing === "monthly");
  expect(label.startsWith("od "))
    .toBe(isFromPrice);
};

describe(
  "services catalog",
  () => {
    it(
      "defines the five service pillars in module order",
      () => {
        expect(servicesCatalog.map(service => service.id))
          .toEqual([
            "mvp",
            "ai",
            "rescue",
            "audit",
            "advisory",
          ]);
        expect(servicesCatalog.map(service => service.module))
          .toEqual([
            "MOD. 01",
            "MOD. 02",
            "MOD. 03",
            "MOD. 04",
            "MOD. 05",
          ]);
        expect(new Set(servicesCatalog.map(service => service.name)).size)
          .toBe(5);
      },
    );

    it(
      "keeps service routes unique",
      () => {
        expect(new Set(servicesCatalog.map(service => service.path)).size)
          .toBe(5);
      },
    );

    it(
      "derives formatted Polish price labels from the numeric floors",
      () => {
        for (const service of servicesCatalog) {
          expect(service.priceFrom.value)
            .toBeGreaterThan(0);
          expect(Number.isSafeInteger(service.priceFrom.value))
            .toBe(true);
          expectPriceLabel(
            service.priceFromLabel,
            service.priceFrom,
            service.billing,
            true,
          );

          for (const tier of service.tiers) {
            if (tier.priceFrom) {
              expect(tier.priceFrom.value)
                .toBeGreaterThan(0);
              expectPriceLabel(
                tier.priceLabel,
                tier.priceFrom,
                service.billing,
                true,
              );
            }
            else {
              expect(tier.priceLabel)
                .toMatch(/^wycena /u);
            }
          }

          expect(service.entryTier.price.value)
            .toBeGreaterThan(0);
          expectPriceLabel(
            service.entryTier.priceLabel,
            service.entryTier.price,
            "project",
            service.entryTier.isFromPrice,
          );
        }
      },
    );

    it(
      "marks only the entry tiers that are credited on proceed",
      () => {
        expect(servicesCatalog
          .filter(service => service.entryTier.creditedOnProceed)
          .map(service => service.id))
          .toEqual([
            "mvp",
            "rescue",
          ]);
      },
    );

    it(
      "gives every service four deliverables and a lower-priced entry step",
      () => {
        for (const service of servicesCatalog) {
          expect(service.deliverables)
            .toHaveLength(4);
          expect(service.tiers.length)
            .toBeGreaterThan(0);
          expect(service.entryTier.price.value)
            .toBeLessThanOrEqual(service.priceFrom.value);
        }
      },
    );

    it(
      "pairs canonical engineering and compliance keywords",
      () => {
        const mvp = getServiceById("mvp");
        const ai = getServiceById("ai");

        expect(mvp.description)
          .toContain("B2B i B2C");
        expect(mvp.deliverables[2])
          .toContain("(CI/CD)");
        expect(mvp.deliverables[2])
          .toContain("(IaC)");
        expect(mvp.tiers[0].name)
          .toContain("(PoC)");
        expect(mvp.tiers[1].name)
          .not.toContain("system B2B");
        expect(ai.description)
          .toContain("(RAG)");
        expect(ai.deliverables[1])
          .toContain("(RAG)");
        expect(ai.deliverables[3])
          .toContain("RODO");
        expect(ai.deliverables[3])
          .toContain("(DPA)");
        expect(servicesCatalog.map(service => service.description)
          .join(" "))
          .not.toContain("Systemy B2B");
      },
    );

    it(
      "exposes the takeover, legacy, verification and principal tiers",
      () => {
        const rescueTiers = getServiceById("rescue").tiers;
        const legacyTier = rescueTiers.find(tier => tier.id === "legacy");

        expect(rescueTiers.map(tier => tier.id))
          .toContain("takeover");
        expect(legacyTier?.priceFrom)
          .toEqual({
            currency: "PLN",
            value: 16_000,
          });
        expect(legacyTier?.timeline)
          .toBe("3–5 tyg.");
        expect(getServiceById("audit").tiers.map(tier => tier.id))
          .toContain("vendor-verify");

        const principalTier = getServiceById("advisory").tiers.find(tier =>
          tier.id === "principal");

        expect(principalTier?.priceLabel)
          .toBe("wycena indywidualna");
        expect(principalTier?.timeline)
          .toBe("80–160 h/mies.");
      },
    );

    it(
      "resolves services by id",
      () => {
        const ids: ServiceId[] = [
          "mvp",
          "ai",
          "rescue",
          "audit",
          "advisory",
        ];

        for (const id of ids) {
          expect(getServiceById(id).id)
            .toBe(id);
          expect(servicesById[id])
            .toBe(getServiceById(id));
        }
      },
    );

    it(
      "builds one Service schema per catalog entry with PLN floor prices",
      () => {
        const schemas = servicesCatalog.map(service => buildServiceSchema({
          billing: service.billing,
          description: service.description,
          name: service.name,
          price: service.priceFrom,
          providerId,
          url: `${baseUrl}${service.path}`,
        }));

        expect(schemas)
          .toHaveLength(5);

        for (const [index, schema] of schemas.entries()) {
          const service = servicesCatalog[index];

          expect(schema["@type"])
            .toBe("Service");
          expect(schema.name)
            .toBe(service.name);
          expect(schema.url)
            .toBe(`${baseUrl}${service.path}`);
          expect(schema.provider)
            .toEqual({ "@id": providerId });
          expect(schema.offers)
            .toMatchObject({
              priceCurrency: service.priceFrom.currency,
              priceSpecification: {
                "@type": service.billing === "monthly" ?
                  "UnitPriceSpecification" :
                  "PriceSpecification",
                "minPrice": service.priceFrom.value,
                "priceCurrency": service.priceFrom.currency,
                ...(service.billing === "monthly" && { unitCode: "MON" }),
              },
            });
        }
      },
    );

    it(
      "builds OfferCatalog JSON-LD with entry tiers and monthly retainers",
      () => {
        const offers = servicesCatalog.flatMap((service) => {
          const serviceUrl = `${baseUrl}${getServicePublicPath(service)}`;
          const serviceOffers: OfferCatalogItem[] = [
            {
              billing: "project",
              description: service.description,
              name: service.entryTier.name,
              price: service.entryTier.price,
              serviceName: service.name,
              url: serviceUrl,
            },
          ];

          for (const tier of service.tiers) {
            if (tier.priceFrom) {
              serviceOffers.push({
                billing: service.billing,
                description: service.description,
                name: tier.name,
                price: tier.priceFrom,
                serviceName: service.name,
                url: serviceUrl,
              });
            }
          }

          return serviceOffers;
        });
        const catalog = buildOfferCatalogSchema(
          "Usługi IT",
          offers,
          `${baseUrl}/oferta`,
        );

        expect(catalog["@type"])
          .toBe("OfferCatalog");
        expect(catalog["@id"])
          .toBe(`${baseUrl}/oferta#offerCatalog`);
        expect(catalog.name)
          .toBe("Usługi IT");

        const items = catalog.itemListElement as unknown as {
          itemOffered: {
            "@type": string
            "name": string
            "provider": { "@id": string }
            "url": string
          }
          name: string
          priceCurrency: string
          priceSpecification: {
            "@type": string
            "minPrice": number
            "unitCode"?: string
          }
        }[];

        expect(items)
          .toHaveLength(offers.length);
        expect(items.map(item => item.name))
          .toEqual(offers.map(offer => offer.name));
        expect(items.map(item => item.priceSpecification.minPrice))
          .toEqual(offers.map(offer => offer.price.value));
        expect(items.map(item => item.priceCurrency))
          .toEqual(offers.map(offer => offer.price.currency));
        expect(items.map(item => item.itemOffered.name))
          .toEqual(offers.map(offer => offer.serviceName));
        expect(items.every(item => item.itemOffered["@type"] === "Service"))
          .toBe(true);
        expect(items.map(item => item.itemOffered.url))
          .toEqual(offers.map(offer => offer.url));
        expect(items.every(item => item.itemOffered.provider["@id"] === providerId))
          .toBe(true);

        const entryPrices = servicesCatalog.map(service =>
          service.entryTier.price.value);

        for (const price of entryPrices) {
          expect(items.some(item => item.priceSpecification.minPrice === price))
            .toBe(true);
        }

        const advisoryOffers = items.filter(item =>
          item.itemOffered.name === servicesById.advisory.name);

        expect(advisoryOffers.length)
          .toBeGreaterThan(0);
        expect(advisoryOffers
          .filter(item => item.name !== servicesById.advisory.entryTier.name)
          .every(item =>
            item.priceSpecification["@type"] === "UnitPriceSpecification" &&
            item.priceSpecification.unitCode === "MON"))
          .toBe(true);
      },
    );
  },
);
