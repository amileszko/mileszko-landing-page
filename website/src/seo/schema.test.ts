import { describe, expect, it } from "vitest";

import { businessProfile } from "../constants/businessProfile";
import { buildGuidesHubSchema } from "./guides";
import {
  buildBreadcrumbSchema,
  buildBusinessSchema,
  buildFaqSchema,
  buildGuideSchema,
  buildOwnerSchema,
  buildServiceSchema,
  buildWebApplicationSchema,
  buildWebPageSchema,
  buildWebsiteSchema,
} from "./schema";

const baseUrl = "https://mileszko.pl";

const owner = buildOwnerSchema({
  baseUrl,
  email: "kontakt@b2b.mileszko.pl",
  jobTitle: "Senior Full-Stack Architect & SaaS Consultant",
  name: "Amadeusz Mileszko",
  profiles: [
    "https://github.com/amileszko",
    "https://www.linkedin.com/in/amadeusz-mileszko",
  ],
});

const business = buildBusinessSchema({
  baseUrl,
  email: "kontakt@b2b.mileszko.pl",
  ownerId: owner["@id"],
});

const website = buildWebsiteSchema({
  baseUrl,
  businessId: business["@id"],
  description: "Opis strony",
  inLanguage: "pl",
});

describe(
  "structured data builders",
  () => {
    it(
      "builds the person and business entities with stable ids",
      () => {
        expect(owner)
          .toMatchObject({
            "@id": "https://mileszko.pl/#owner",
            "@type": "Person",
            "email": "kontakt@b2b.mileszko.pl",
            "image": "https://mileszko.pl/avatar.webp",
            "name": "Amadeusz Mileszko",
            "url": "https://mileszko.pl/o-mnie",
          });
        expect(owner.sameAs)
          .toEqual([
            "https://github.com/amileszko",
            "https://www.linkedin.com/in/amadeusz-mileszko",
          ]);
        expect(owner.knowsAbout)
          .toContain("AI/LLM/RAG");
        expect(business)
          .toMatchObject({
            "@id": "https://mileszko.pl/#business",
            "@type": "ProfessionalService",
            "email": "kontakt@b2b.mileszko.pl",
            "founder": { "@id": owner["@id"] },
            "priceRange": "4500 PLN - 100000 PLN",
            "taxID": "PL2810095737",
            "vatID": "PL2810095737",
          });
        expect(business.address)
          .toEqual({
            "@type": "PostalAddress",
            "addressCountry": "PL",
            "addressLocality": "Poznań",
            "addressRegion": "Wielkopolskie",
            "postalCode": "60-514",
          });
        expect(business.areaServed)
          .toEqual([
            {
              "@type": "Country",
              "name": "Polska",
            },
            {
              "@type": "City",
              "name": "Poznań",
            },
          ]);
      },
    );

    it(
      "builds the website node published by the business",
      () => {
        expect(website)
          .toMatchObject({
            "@id": "https://mileszko.pl/#website",
            "@type": "WebSite",
            "name": businessProfile.siteName,
            "publisher": { "@id": business["@id"] },
            "url": baseUrl,
          });
      },
    );

    it(
      "links the web page to the owner, website and breadcrumb",
      () => {
        const pageUrl = "https://mileszko.pl/oferta";
        const breadcrumb = buildBreadcrumbSchema(
          pageUrl,
          [
            {
              name: "Strona główna",
              url: "https://mileszko.pl/",
            },
            {
              name: "Oferta",
              url: pageUrl,
            },
          ],
        );

        const webPage = buildWebPageSchema({
          authorId: owner["@id"],
          breadcrumbId: breadcrumb["@id"],
          description: "Opis oferty",
          image: `https://mileszko.pl${businessProfile.defaultOgImagePath}`,
          inLanguage: "pl",
          name: "Oferta",
          url: pageUrl,
          websiteId: website["@id"],
        });

        expect(webPage)
          .toMatchObject({
            "@id": "https://mileszko.pl/oferta#webPage",
            "@type": "WebPage",
            "author": { "@id": owner["@id"] },
            "breadcrumb": { "@id": breadcrumb["@id"] },
            "creator": { "@id": owner["@id"] },
            "isPartOf": { "@id": website["@id"] },
            "url": pageUrl,
          });
      },
    );

    it(
      "numbers breadcrumb items from the home page down",
      () => {
        const breadcrumb = buildBreadcrumbSchema(
          "https://mileszko.pl/oferta",
          [
            {
              name: "Strona główna",
              url: "https://mileszko.pl/",
            },
            {
              name: "Oferta",
              url: "https://mileszko.pl/oferta",
            },
          ],
        );

        expect(breadcrumb["@id"])
          .toBe("https://mileszko.pl/oferta#breadcrumb");
        expect(breadcrumb.itemListElement)
          .toEqual([
            {
              "@type": "ListItem",
              "item": { "@id": "https://mileszko.pl/" },
              "name": "Strona główna",
              "position": 1,
            },
            {
              "@type": "ListItem",
              "item": { "@id": "https://mileszko.pl/oferta" },
              "name": "Oferta",
              "position": 2,
            },
          ]);
      },
    );

    it(
      "builds a service offer with a PLN minimum price",
      () => {
        const service = buildServiceSchema({
          areaServed: [
            "Poznań",
            "Polska",
          ],
          description: "Audyt architektury i kosztów",
          name: "Architecture & Cost Audit",
          price: { currency: "PLN", value: 4500 },
          providerId: business["@id"],
          url: "https://mileszko.pl/oferta#audyt",
        });

        expect(service)
          .toMatchObject({
            "@type": "Service",
            "name": "Architecture & Cost Audit",
            "provider": { "@id": business["@id"] },
            "url": "https://mileszko.pl/oferta#audyt",
          });
        expect(service.offers)
          .toMatchObject({
            "@type": "Offer",
            "priceCurrency": "PLN",
            "priceSpecification": {
              "@type": "PriceSpecification",
              "minPrice": 4500,
              "priceCurrency": "PLN",
            },
          });
      },
    );

    it(
      "builds FAQ entries as question and answer entities",
      () => {
        expect(buildFaqSchema([{
          answer: "Od 5 tys. zł netto.",
          question: "Ile kosztuje audyt?",
        }]))
          .toEqual({
            "@type": "FAQPage",
            "mainEntity": [{
              "@type": "Question",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Od 5 tys. zł netto.",
              },
              "name": "Ile kosztuje audyt?",
            }],
          });
      },
    );

    it(
      "builds the configurator as a business web application",
      () => {
        expect(buildWebApplicationSchema({
          description: "Sprawdź orientacyjną wycenę.",
          inLanguage: "pl",
          name: "Konfigurator wyceny",
          url: "https://mileszko.pl/wycena",
        }))
          .toEqual({
            "@id": "https://mileszko.pl/wycena#webApplication",
            "@type": "WebApplication",
            "applicationCategory": "BusinessApplication",
            "description": "Sprawdź orientacyjną wycenę.",
            "inLanguage": "pl",
            "name": "Konfigurator wyceny",
            "offers": {
              "@type": "Offer",
              "price": 0,
              "priceCurrency": "PLN",
            },
            "operatingSystem": "Web",
            "provider": { "@id": "https://mileszko.pl/#business" },
            "url": "https://mileszko.pl/wycena",
          });
      },
    );

    it(
      "builds guide articles with dates, absolute image and graph links",
      () => {
        const guide = buildGuideSchema({
          authorId: owner["@id"],
          dateModified: "2025-08-25T00:00:00.000Z",
          datePublished: "2025-08-25T00:00:00.000Z",
          description: "Opis artykułu",
          headline: "Tytuł artykułu",
          image: `https://mileszko.pl${businessProfile.defaultOgImagePath}`,
          inLanguage: "pl",
          publisherId: business["@id"],
          type: "BlogPosting",
          url: "https://mileszko.pl/przewodniki/artykul",
        });

        expect(guide)
          .toMatchObject({
            "@id": "https://mileszko.pl/przewodniki/artykul#article",
            "@type": "BlogPosting",
            "dateModified": "2025-08-25T00:00:00.000Z",
            "datePublished": "2025-08-25T00:00:00.000Z",
            "image": `https://mileszko.pl${businessProfile.defaultOgImagePath}`,
            "mainEntityOfPage": { "@id": "https://mileszko.pl/przewodniki/artykul#webPage" },
            "publisher": { "@id": business["@id"] },
          });
      },
    );

    it(
      "defaults guide articles to TechArticle",
      () => {
        expect(buildGuideSchema({
          authorId: owner["@id"],
          dateModified: "2025-08-25T00:00:00.000Z",
          datePublished: "2025-08-25T00:00:00.000Z",
          description: "Opis przewodnika",
          headline: "Przewodnik",
          image: `https://mileszko.pl${businessProfile.defaultOgImagePath}`,
          inLanguage: "pl",
          publisherId: business["@id"],
          url: "https://mileszko.pl/przewodniki/przewodnik",
        })["@type"])
          .toBe("TechArticle");
      },
    );

    it(
      "builds the guides hub with one ItemList and an FAQPage",
      () => {
        const graph = buildGuidesHubSchema({
          baseUrl,
          description: "Opis hubu przewodników",
          faqItems: [
            {
              answer: "Odpowiedź",
              question: "Pytanie",
            },
          ],
          guides: [
            {
              description: "Opis pierwszego przewodnika",
              path: "/przewodniki/pierwszy",
              title: "Pierwszy przewodnik",
            },
            {
              description: "Opis drugiego przewodnika",
              path: "/przewodniki/drugi",
              title: "Drugi przewodnik",
            },
          ],
          path: "/przewodniki",
          title: "Przewodniki",
        });
        const nodes = graph["@graph"] as unknown as Record<string, unknown>[];
        const collectionPage = nodes.find(node =>
          node["@type"] === "CollectionPage") as {
          mainEntity: {
            itemListElement: unknown[]
          }
        };

        expect(collectionPage.mainEntity.itemListElement)
          .toHaveLength(2);
        expect(nodes.filter(node => node["@type"] === "ItemList"))
          .toHaveLength(0);
        expect(nodes.some(node => node["@type"] === "FAQPage"))
          .toBe(true);
      },
    );
  },
);
