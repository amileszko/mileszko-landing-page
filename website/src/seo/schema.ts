import {
  type BlogPosting,
  type BreadcrumbList,
  type FAQPage,
  type PersonLeaf,
  type PostalAddress,
  type ProfessionalServiceLeaf,
  type Service,
  type TechArticle,
  type WebPage,
  type WebSite,
} from "schema-dts";


const BUSINESS_NAME =
  "Amadeusz Mileszko — Tworzenie Aplikacji, Wdrożenia AI i Doradztwo Technologiczne";
const DEFAULT_OG_IMAGE_PATH = "/og-default.png";
const KNOWS_ABOUT = [
  "SaaS",
  "Web Applications",
  "AI/LLM/RAG",
  "Cloud Architecture",
  "Cost Optimization",
];
const PRICE_RANGE = "4500 PLN - 100000 PLN";
const SITE_NAME = "Amadeusz Mileszko";
const TAX_ID = "PL2810095737";

const ADDRESS: PostalAddress = {
  "@type": "PostalAddress",
  "addressCountry": "PL",
  "addressLocality": "Poznań",
  "addressRegion": "Wielkopolskie",
  "postalCode": "60-514",
};

interface BreadcrumbItem {
  name: string
  url: string
}

interface BusinessInput {
  baseUrl: string
  ownerId: string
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
  type?: "BlogPosting" | "TechArticle"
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
  description: string
  minPrice: number
  name: string
  providerId: string
  url: string
}

interface WebPageInput {
  authorId: string
  breadcrumbId?: string
  description: string
  image: string
  inLanguage: string
  name: string
  url: string
  websiteId: string
}

interface WebsiteInput {
  baseUrl: string
  businessId: string
  description: string
  inLanguage: string
}

const buildOwnerSchema = (
  input: OwnerInput,
): PersonLeaf & { "@id": string } => ({
  "@id": `${input.baseUrl}/#owner`,
  "@type": "Person",
  "email": input.email,
  "image": `${input.baseUrl}/avatar.webp`,
  "jobTitle": input.jobTitle,
  "knowsAbout": KNOWS_ABOUT,
  "name": input.name,
  "sameAs": input.profiles,
  "url": `${input.baseUrl}/o-mnie`,
});

const buildBusinessSchema = (
  input: BusinessInput,
): ProfessionalServiceLeaf & { "@id": string } => ({
  "@id": `${input.baseUrl}/#business`,
  "@type": "ProfessionalService",
  "address": ADDRESS,
  "areaServed": [
    {
      "@type": "Country",
      "name": "Polska",
    },
    {
      "@type": "City",
      "name": "Poznań",
    },
  ],
  "founder": { "@id": input.ownerId },
  "name": BUSINESS_NAME,
  "priceRange": PRICE_RANGE,
  "taxID": TAX_ID,
  "url": input.baseUrl,
  "vatID": TAX_ID,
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

const buildWebPageSchema = (
  input: WebPageInput,
): WebPage & { "@id": string } => ({
  "@id": `${input.url}#webPage`,
  "@type": "WebPage",
  "author": { "@id": input.authorId },
  ...(input.breadcrumbId && { breadcrumb: { "@id": input.breadcrumbId } }),
  "creator": { "@id": input.authorId },
  "description": input.description,
  "image": input.image,
  "inLanguage": input.inLanguage,
  "isPartOf": { "@id": input.websiteId },
  "name": input.name,
  "url": input.url,
});

const buildBreadcrumbSchema = (
  pageUrl: string,
  items: BreadcrumbItem[],
): BreadcrumbList & { "@id": string } => ({
  "@id": `${pageUrl}#breadcrumb`,
  "@type": "BreadcrumbList",
  "itemListElement": items.map((item, index) => ({
    "@type": "ListItem",
    "item": { "@id": item.url },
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
    "priceCurrency": "PLN",
    "priceSpecification": {
      "@type": "PriceSpecification",
      "minPrice": input.minPrice,
      "priceCurrency": "PLN",
    },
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

const buildGuideSchema = (
  input: GuideInput,
): BlogPosting | TechArticle => {
  const article = {
    "@id": `${input.url}#article`,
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
  buildOwnerSchema,
  buildServiceSchema,
  buildWebPageSchema,
  buildWebsiteSchema,
  DEFAULT_OG_IMAGE_PATH,
  type FaqItem,
  type GuideInput,
  SITE_NAME,
};
