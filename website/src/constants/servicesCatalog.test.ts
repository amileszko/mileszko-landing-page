import { describe, expect, it } from "vitest";

import { buildOfferCatalogSchema, buildServiceSchema } from "../seo/schema";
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
                .toBe("wycena etapowa");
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
      "includes a staged legacy modernization tier on the rescue service",
      () => {
        const legacyTier = getServiceById("rescue").tiers.find(tier =>
          tier.id === "legacy");

        expect(legacyTier?.priceLabel)
          .toBe("wycena etapowa");
        expect(legacyTier?.priceFrom)
          .toBeUndefined();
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
                "@type": "PriceSpecification",
                "minPrice": service.priceFrom.value,
                "priceCurrency": service.priceFrom.currency,
              },
            });
        }
      },
    );

    it(
      "builds OfferCatalog JSON-LD with one PLN offer per service",
      () => {
        const catalog = buildOfferCatalogSchema(
          "Usługi IT",
          servicesCatalog.map(service => ({
            description: service.description,
            name: service.name,
            price: service.priceFrom,
            url: `${baseUrl}${getServicePublicPath(service)}`,
          })),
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
          priceCurrency: string
          priceSpecification: { minPrice: number }
        }[];

        expect(items)
          .toHaveLength(5);
        expect(items.map(item => item.itemOffered.name))
          .toEqual(servicesCatalog.map(service => service.name));
        expect(items.map(item => item.priceSpecification.minPrice))
          .toEqual(servicesCatalog.map(service => service.priceFrom.value));
        expect(items.map(item => item.priceCurrency))
          .toEqual(servicesCatalog.map(service => service.priceFrom.currency));
        expect(items.every(item => item.itemOffered["@type"] === "Service"))
          .toBe(true);
        expect(items.map(item => item.itemOffered.url))
          .toEqual(servicesCatalog.map(service =>
            `${baseUrl}${getServicePublicPath(service)}`));
        expect(items.every(item => item.itemOffered.provider["@id"] === providerId))
          .toBe(true);
      },
    );
  },
);
