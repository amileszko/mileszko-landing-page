import { type ContactPage, type Graph } from "schema-dts";

import { buildFaqSchema, type FaqItem } from "./schema";
import { buildSiteUrl } from "./url";

interface ContactSchemaInput {
  baseUrl: string
  description: string
  faqItems: FaqItem[]
  inLanguage: string
  path: string
  title: string
}

const buildContactSchema = ({
  baseUrl,
  description,
  faqItems,
  inLanguage,
  path,
  title,
}: ContactSchemaInput): Graph => {
  const pageUrl = buildSiteUrl(baseUrl, path);
  const businessId = `${new URL(baseUrl).origin}/#business`;
  const contactPage: ContactPage = {
    "@id": `${pageUrl}#contactPage`,
    "@type": "ContactPage",
    "about": { "@id": businessId },
    "description": description,
    "inLanguage": inLanguage,
    "mainEntity": { "@id": businessId },
    "name": title,
    "url": pageUrl,
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      contactPage,
      buildFaqSchema(faqItems),
    ],
  };
};

export { buildContactSchema };
