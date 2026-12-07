import {
  type CollectionPage,
  type Graph,
  type ItemList,
  type ListItem,
  type TechArticle,
} from "schema-dts";

import { buildFaqSchema, type FaqItem } from "./schema";
import { buildSiteUrl } from "./url";

interface GuideListEntry {
  description: string
  path: string
  title: string
}

interface GuidesHubSchemaInput {
  baseUrl: string
  description: string
  faqItems: FaqItem[]
  guides: GuideListEntry[]
  path: string
  title: string
}

const buildGuidesHubSchema = ({
  baseUrl,
  description,
  faqItems,
  guides,
  path,
  title,
}: GuidesHubSchemaInput): Graph => {
  const pageUrl = buildSiteUrl(baseUrl, path);
  const itemListElement: ListItem[] = guides.map((guide, index) => {
    const article: TechArticle = {
      "@type": "TechArticle",
      "description": guide.description,
      "headline": guide.title,
      "url": buildSiteUrl(baseUrl, guide.path),
    };

    return {
      "@type": "ListItem",
      "item": article,
      "position": index + 1,
    };
  });
  const itemList: ItemList = {
    "@type": "ItemList",
    itemListElement,
  };
  const collectionPage: CollectionPage = {
    "@id": `${pageUrl}#collection`,
    "@type": "CollectionPage",
    "description": description,
    "mainEntity": itemList,
    "name": title,
    "url": pageUrl,
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      collectionPage,
      buildFaqSchema(faqItems),
    ],
  };
};

export { buildGuidesHubSchema, type GuideListEntry };
