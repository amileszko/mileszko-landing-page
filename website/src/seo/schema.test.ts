import { describe, expect, it } from "vitest";

import { businessProfile } from "../constants/businessProfile";
import { buildGuidesItemList } from "./guides";
import {
  buildBreadcrumbSchema,
  buildBusinessSchema,
  buildFaqSchema,
  buildGuideSchema,
  buildOfferCatalogSchema,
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
  jobTitle: "Senior Full-Stack & Cloud Architect",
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
  profiles: [
    "https://www.linkedin.com/company/mileszko-pl",
    "https://clutch.co/profile/amadeusz-mileszko",
    "https://aleo.com/pl/firma/amadeusz-mileszko-poznan",
  ],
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
          .toContain("Wdrożenia AI");
        expect(owner.alumniOf)
          .toMatchObject({
            "@type": "CollegeOrUniversity",
            "name": "Politechnika Poznańska",
          });
        expect(owner.award)
          .toEqual(["Data Ninja – 3. miejsce"]);
        const credentials = (Array.isArray(owner.hasCredential) ?
          owner.hasCredential :
          []) as { name?: string }[];

        expect(credentials.map(credential => credential.name))
          .toEqual([
            "Mgr inż. informatyki – Technologie Inżynierii Oprogramowania",
            "AWS Certified Solutions Architect – Associate",
          ]);
        expect(business)
          .toMatchObject({
            "@id": "https://mileszko.pl/#business",
            "@type": "ProfessionalService",
            "email": "kontakt@b2b.mileszko.pl",
            "founder": { "@id": owner["@id"] },
            "image": "https://mileszko.pl/og-default.png",
            "logo": "https://mileszko.pl/web-app-manifest-192x192.png",
            "priceRange": "1200 PLN - 160000 PLN",
            "sameAs": [
              "https://www.linkedin.com/company/mileszko-pl",
              "https://clutch.co/profile/amadeusz-mileszko",
              "https://aleo.com/pl/firma/amadeusz-mileszko-poznan",
            ],
            "taxID": "2810095737",
            "vatID": "PL2810095737",
          });
        expect(buildBusinessSchema({
          baseUrl,
          email: "kontakt@b2b.mileszko.pl",
          ownerId: owner["@id"],
        }).sameAs)
          .toBeUndefined();
        expect(business.address)
          .toEqual({
            "@type": "PostalAddress",
            "addressCountry": "PL",
            "addressLocality": "Poznań",
            "addressRegion": "Wielkopolskie",
            "postalCode": "60-514",
            "streetAddress": "ul. Augustyna Szamarzewskiego 21/lok. 2",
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
            {
              "@type": "AdministrativeArea",
              "name": "Unia Europejska",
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
      "uses one page node for the generic and subtype variants",
      () => {
        const pageUrl = "https://mileszko.pl/o-mnie";
        const profilePage = buildWebPageSchema({
          aboutId: owner["@id"],
          authorId: owner["@id"],
          description: "Opis profilu",
          image: `https://mileszko.pl${businessProfile.defaultOgImagePath}`,
          inLanguage: "pl",
          mainEntityId: owner["@id"],
          name: "O mnie",
          type: "ProfilePage",
          url: pageUrl,
          websiteId: website["@id"],
        });

        expect(profilePage)
          .toMatchObject({
            "@id": "https://mileszko.pl/o-mnie#webPage",
            "@type": "ProfilePage",
            "about": { "@id": owner["@id"] },
            "mainEntity": { "@id": owner["@id"] },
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
              "item": {
                "@id": "https://mileszko.pl/",
                "@type": "WebPage",
                "name": "Strona główna",
                "url": "https://mileszko.pl/",
              },
              "name": "Strona główna",
              "position": 1,
            },
            {
              "@type": "ListItem",
              "item": {
                "@id": "https://mileszko.pl/oferta",
                "@type": "WebPage",
                "name": "Oferta",
                "url": "https://mileszko.pl/oferta",
              },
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
          billing: "project",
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
      "marks monthly retainers with a unit price specification",
      () => {
        const service = buildServiceSchema({
          billing: "monthly",
          description: "Wsparcie architekta",
          name: "Doradztwo technologiczne",
          price: { currency: "PLN", value: 5000 },
          providerId: business["@id"],
          url: "https://mileszko.pl/uslugi/doradztwo-technologiczne",
        });

        expect(service.offers)
          .toMatchObject({
            "@type": "Offer",
            "priceSpecification": {
              "@type": "UnitPriceSpecification",
              "minPrice": 5000,
              "priceCurrency": "PLN",
              "unitCode": "MON",
            },
          });
      },
    );

    it(
      "builds an offer catalog with entry tiers and monthly units",
      () => {
        const catalog = buildOfferCatalogSchema(
          "Usługi IT",
          [
            {
              billing: "project",
              description: "Diagnoza repozytorium",
              name: "Diagnoza repozytorium i plan ratunkowy",
              price: { currency: "PLN", value: 2500 },
              serviceName: "Dokończenie aplikacji",
              url: "https://mileszko.pl/uslugi/vibecoding-i-naprawa-aplikacji",
            },
            {
              billing: "monthly",
              description: "Wsparcie architekta",
              name: "Stały partner technologiczny",
              price: { currency: "PLN", value: 5000 },
              serviceName: "Doradztwo technologiczne",
              url: "https://mileszko.pl/uslugi/doradztwo-technologiczne",
            },
          ],
          "https://mileszko.pl/oferta",
        );

        expect(catalog["@id"])
          .toBe("https://mileszko.pl/oferta#offerCatalog");
        expect(catalog.itemListElement)
          .toHaveLength(2);
        expect(catalog.itemListElement)
          .toMatchObject([
            {
              "@type": "Offer",
              "itemOffered": {
                "@type": "Service",
                "name": "Dokończenie aplikacji",
                "provider": { "@id": "https://mileszko.pl/#business" },
              },
              "name": "Diagnoza repozytorium i plan ratunkowy",
              "priceSpecification": {
                "@type": "PriceSpecification",
                "minPrice": 2500,
              },
            },
            {
              "@type": "Offer",
              "priceSpecification": {
                "@type": "UnitPriceSpecification",
                "minPrice": 5000,
                "unitCode": "MON",
              },
            },
          ]);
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
      "builds guide articles with dates, section, absolute image and graph links",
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
          section: "Koszty i wyceny",
          type: "BlogPosting",
          url: "https://mileszko.pl/przewodniki/artykul",
        });

        expect(guide)
          .toMatchObject({
            "@id": "https://mileszko.pl/przewodniki/artykul#article",
            "@type": "BlogPosting",
            "articleSection": "Koszty i wyceny",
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
      "builds the guides hub with complete article items",
      () => {
        const itemList = buildGuidesItemList({
          authorId: owner["@id"],
          baseUrl,
          guides: [
            {
              category: "Koszty i wyceny",
              date: "2026-12-07",
              description: "Opis pierwszego przewodnika",
              path: "/przewodniki/pierwszy",
              title: "Pierwszy przewodnik",
            },
            {
              category: "AI i RODO",
              date: "2026-12-07",
              description: "Opis drugiego przewodnika",
              path: "/przewodniki/drugi",
              title: "Drugi przewodnik",
            },
          ],
          image: `https://mileszko.pl${businessProfile.defaultOgImagePath}`,
          inLanguage: "pl",
          publisherId: business["@id"],
        });
        const items = itemList.itemListElement as unknown as {
          item: Record<string, unknown>
        }[];

        expect(items)
          .toHaveLength(2);
        expect(items[0]?.item)
          .toMatchObject({
            "@id": "https://mileszko.pl/przewodniki/pierwszy#article",
            "@type": "TechArticle",
            "articleSection": "Koszty i wyceny",
            "author": { "@id": owner["@id"] },
            "datePublished": "2026-12-07T00:00:00.000Z",
            "publisher": { "@id": business["@id"] },
          });
        expect(items[1]?.item)
          .toMatchObject({
            "@id": "https://mileszko.pl/przewodniki/drugi#article",
          });
      },
    );
  },
);
