import {
  type BlogPosting,
  type BreadcrumbList,
  type EducationalOccupationalCredential,
  type FAQPage,
  type ItemList,
  type OfferCatalog,
  type PersonLeaf,
  type PostalAddress,
  type PriceSpecification,
  type ProfessionalServiceLeaf,
  type Service,
  type TechArticle,
  type UnitPriceSpecification,
  type WebApplication,
  type WebPage,
  type WebSite,
} from "schema-dts";

import { businessProfile } from "../constants/businessProfile";
import { type Money } from "../utils/moneyUtils";

type ServiceBilling = "monthly" | "project";

type WebPageType = "CollectionPage" | "ContactPage" | "ProfilePage" | "WebPage";

const BUSINESS_NAME = businessProfile.serviceName;
const KNOWS_ABOUT = businessProfile.knowsAbout;
const PRICE_RANGE = [
  businessProfile.priceRange.min,
  businessProfile.priceRange.max,
].map(price => `${price.value} ${price.currency}`)
  .join(" - ");
const SITE_NAME = businessProfile.siteName;
const TAX_ID = businessProfile.taxId;

const ADDRESS: PostalAddress = {
  "@type": "PostalAddress",
  "addressCountry": businessProfile.address.country,
  "addressLocality": businessProfile.address.locality,
  "addressRegion": businessProfile.address.region,
  "postalCode": businessProfile.address.postalCode,
  "streetAddress": businessProfile.address.streetAddress,
};

interface BreadcrumbItem {
  name: string
  url: string
}

interface BusinessInput {
  baseUrl: string
  email: string
  ownerId: string
  profiles?: string[]
}

interface FaqItem {
  answer: string
  question: string
}

interface GuideInput {
  authorId: string
  dateModified: string
  datePublished: string
  description: string
  headline: string
  image: string
  inLanguage: string
  publisherId: string
  section?: string
  type?: "BlogPosting" | "TechArticle"
  url: string
}

interface OfferCatalogItem {
  billing: ServiceBilling
  description: string
  name: string
  price: Money
  serviceName: string
  url: string
}

interface OwnerInput {
  baseUrl: string
  email: string
  jobTitle: string
  name: string
  profiles: string[]
}

interface ServiceInput {
  areaServed?: string[]
  billing: ServiceBilling
  description: string
  name: string
  price: Money
  providerId: string
  url: string
}

interface WebApplicationInput {
  description: string
  inLanguage: string
  name: string
  url: string
}

interface WebPageInput {
  aboutId?: string
  authorId: string
  breadcrumbId?: string
  description: string
  image: string
  inLanguage: string
  mainEntity?: ItemList
  mainEntityId?: string
  name: string
  type?: WebPageType
  url: string
  websiteId: string
}

interface WebsiteInput {
  baseUrl: string
  businessId: string
  description: string
  inLanguage: string
}

const buildPriceSpecification = (
  price: Money,
  billing: ServiceBilling,
): PriceSpecification | UnitPriceSpecification => billing === "monthly" ?
  {
    "@type": "UnitPriceSpecification",
    "minPrice": price.value,
    "priceCurrency": price.currency,
    "unitCode": "MON",
  } :
  {
    "@type": "PriceSpecification",
    "minPrice": price.value,
    "priceCurrency": price.currency,
  };

const buildOwnerSchema = (
  input: OwnerInput,
): PersonLeaf & { "@id": string } => {
  const school = {
    "@type": "CollegeOrUniversity" as const,
    "name": businessProfile.ownerEducation.school,
  };
  const credentials: EducationalOccupationalCredential[] = [
    {
      "@type": "EducationalOccupationalCredential",
      "credentialCategory": "degree",
      "name": businessProfile.ownerEducation.degree,
      "recognizedBy": school,
    },
    ...businessProfile.ownerCredentials.map(credential => ({
      "@type": "EducationalOccupationalCredential" as const,
      "credentialCategory": "certificate",
      "identifier": credential.credentialId,
      "name": credential.name,
      "recognizedBy": {
        "@type": "Organization" as const,
        "name": credential.issuer,
      },
    })),
  ];

  return {
    "@id": `${input.baseUrl}/#owner`,
    "@type": "Person",
    "alumniOf": school,
    "award": businessProfile.ownerAwards,
    "email": input.email,
    "hasCredential": credentials,
    "image": `${input.baseUrl}${businessProfile.ownerImagePath}`,
    "jobTitle": input.jobTitle,
    "knowsAbout": KNOWS_ABOUT,
    "name": input.name,
    "sameAs": input.profiles,
    "url": `${input.baseUrl}${businessProfile.ownerAboutPath}`,
  };
};

const buildBusinessSchema = (
  input: BusinessInput,
): ProfessionalServiceLeaf & { "@id": string } => ({
  "@id": `${input.baseUrl}/#business`,
  "@type": "ProfessionalService",
  "address": ADDRESS,
  "areaServed": businessProfile.areaServed.map(area => ({
    "@type": area.type,
    "name": area.name,
  })),
  "email": input.email,
  "founder": { "@id": input.ownerId },
  "image": `${input.baseUrl}${businessProfile.defaultOgImagePath}`,
  "logo": `${input.baseUrl}${businessProfile.logoPath}`,
  "name": BUSINESS_NAME,
  "priceRange": PRICE_RANGE,
  ...(input.profiles && input.profiles.length > 0 && {
    sameAs: input.profiles,
  }),
  "taxID": TAX_ID,
  "url": input.baseUrl,
  "vatID": businessProfile.vatId,
});

const buildWebsiteSchema = (
  input: WebsiteInput,
): WebSite & { "@id": string } => ({
  "@id": `${input.baseUrl}/#website`,
  "@type": "WebSite",
  "description": input.description,
  "inLanguage": input.inLanguage,
  "name": SITE_NAME,
  "publisher": { "@id": input.businessId },
  "url": input.baseUrl,
});

const buildWebApplicationSchema = (
  input: WebApplicationInput,
): WebApplication & { "@id": string } => {
  const origin = new URL(input.url).origin;

  return {
    "@id": `${input.url}#webApplication`,
    "@type": "WebApplication",
    "applicationCategory": "BusinessApplication",
    "description": input.description,
    "inLanguage": input.inLanguage,
    "name": input.name,
    "offers": {
      "@type": "Offer",
      "price": 0,
      "priceCurrency": "PLN",
    },
    "operatingSystem": "Web",
    "provider": { "@id": `${origin}/#business` },
    "url": input.url,
  };
};

const buildWebPageSchema = (
  input: WebPageInput,
): WebPage & { "@id": string } => {
  const mainEntity = input.mainEntity ??
    (input.mainEntityId ? { "@id": input.mainEntityId } : undefined);

  return {
    "@id": `${input.url}#webPage`,
    "@type": input.type ?? "WebPage",
    ...(input.aboutId && { about: { "@id": input.aboutId } }),
    "author": { "@id": input.authorId },
    ...(input.breadcrumbId && { breadcrumb: { "@id": input.breadcrumbId } }),
    "creator": { "@id": input.authorId },
    "description": input.description,
    "image": input.image,
    "inLanguage": input.inLanguage,
    "isPartOf": { "@id": input.websiteId },
    ...(mainEntity && { mainEntity }),
    "name": input.name,
    "url": input.url,
  };
};

const buildBreadcrumbSchema = (
  pageUrl: string,
  items: BreadcrumbItem[],
): BreadcrumbList & { "@id": string } => ({
  "@id": `${pageUrl}#breadcrumb`,
  "@type": "BreadcrumbList",
  "itemListElement": items.map((item, index) => ({
    "@type": "ListItem",
    "item": {
      "@id": item.url,
      "@type": "WebPage",
      "name": item.name,
      "url": item.url,
    },
    "name": item.name,
    "position": index + 1,
  })),
});

const buildServiceSchema = (input: ServiceInput): Service => ({
  "@type": "Service",
  ...(input.areaServed && { areaServed: input.areaServed }),
  "description": input.description,
  "name": input.name,
  "offers": {
    "@type": "Offer",
    "priceCurrency": input.price.currency,
    "priceSpecification": buildPriceSpecification(
      input.price,
      input.billing,
    ),
    "url": input.url,
  },
  "provider": { "@id": input.providerId },
  "url": input.url,
});

const buildFaqSchema = (items: FaqItem[]): FAQPage => ({
  "@type": "FAQPage",
  "mainEntity": items.map(item => ({
    "@type": "Question",
    "acceptedAnswer": {
      "@type": "Answer",
      "text": item.answer,
    },
    "name": item.question,
  })),
});

const buildOfferCatalogSchema = (
  catalogName: string,
  items: OfferCatalogItem[],
  pageUrl: string,
): OfferCatalog => {
  const providerId = `${new URL(pageUrl).origin}/#business`;

  return {
    "@id": `${pageUrl}#offerCatalog`,
    "@type": "OfferCatalog",
    "itemListElement": items.map(item => ({
      "@type": "Offer",
      "itemOffered": {
        "@type": "Service",
        "description": item.description,
        "name": item.serviceName,
        "provider": { "@id": providerId },
        "url": item.url,
      },
      "name": item.name,
      "priceCurrency": item.price.currency,
      "priceSpecification": buildPriceSpecification(
        item.price,
        item.billing,
      ),
      "url": item.url,
    })),
    "name": catalogName,
  };
};

const buildGuideSchema = (
  input: GuideInput,
): BlogPosting | TechArticle => {
  const article = {
    "@id": `${input.url}#article`,
    "articleSection": input.section,
    "author": { "@id": input.authorId },
    "dateModified": input.dateModified,
    "datePublished": input.datePublished,
    "description": input.description,
    "headline": input.headline,
    "image": input.image,
    "inLanguage": input.inLanguage,
    "isPartOf": { "@id": `${input.url}#webPage` },
    "mainEntityOfPage": { "@id": `${input.url}#webPage` },
    "name": input.headline,
    "publisher": { "@id": input.publisherId },
    "url": input.url,
  };

  return input.type === "BlogPosting" ?
    {
      ...article,
      "@type": "BlogPosting",
    } :
    {
      ...article,
      "@type": "TechArticle",
    };
};

export {
  type BreadcrumbItem,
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
  type FaqItem,
  type GuideInput,
  type OfferCatalogItem,
  type ServiceBilling,
  type WebApplicationInput,
  type WebPageType,
};
