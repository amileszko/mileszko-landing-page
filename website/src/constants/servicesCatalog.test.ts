import { describe, expect, it } from "vitest";

import {
  buildOfferCatalogSchema,
  buildServiceSchema,
  type OfferCatalogItem,
} from "../seo/schema";
import { type Money } from "../utils/moneyUtils";
import {
  formatTierPriceLabel,
  getServiceById,
  getServicePublicPath,
  type ServiceId,
  servicesById,
  servicesCatalog,
} from "./servicesCatalog";

const baseUrl = "https://mileszko.pl";
const providerId = `${baseUrl}/#business`;

const PRICE_LABEL_PATTERN =
  /^(?:od )?\d{1,3}(?:\u{00A0}\d{3})*\u{00A0}\S+\u{00A0}netto$/u;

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
    .toMatch(PRICE_LABEL_PATTERN);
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
            "rescue",
            "ai",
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
                tier.isFromPrice ?? true,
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
        const advisoryMonthlyOffers = advisoryOffers
          .filter(item => item.name !== servicesById.advisory.entryTier.name);

        expect(advisoryMonthlyOffers.map(item =>
          item.priceSpecification.minPrice))
          .toEqual([
            1800,
            3500,
            8500,
          ]);
        expect(advisoryMonthlyOffers
          .every(item =>
            item.priceSpecification["@type"] === "UnitPriceSpecification" &&
            item.priceSpecification.unitCode === "MON"))
          .toBe(true);
      },
    );

    it(
      "formats fixed-price tiers without the 'od' prefix when isFromPrice is false",
      () => {
        expect(formatTierPriceLabel(
          {
            id: "vibe-guard",
            isFromPrice: false,
            name: "Stała opieka",
            priceFrom: {
              currency: "PLN",
              value: 1800,
            },
            timeline: "5 h/mies.",
          },
          "monthly",
        ))
          .toBe("1\u{00A0}800\u{00A0}zł/mies.\u{00A0}netto");
        expect(formatTierPriceLabel(
          {
            id: "audit-360",
            isFromPrice: false,
            name: "Audyt 360°",
            priceFrom: {
              currency: "PLN",
              value: 9500,
            },
            timeline: "5–6 dni",
          },
          "project",
        ))
          .toBe("9\u{00A0}500\u{00A0}zł\u{00A0}netto");
        expect(formatTierPriceLabel(
          {
            id: "mvp",
            name: "MVP",
            priceFrom: {
              currency: "PLN",
              value: 29_000,
            },
            timeline: "3,5–5 tyg.",
          },
          "project",
        ))
          .toBe("od 29\u{00A0}000\u{00A0}zł\u{00A0}netto");
      },
    );
  },
);
