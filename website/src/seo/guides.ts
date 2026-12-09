import { type ItemList, type ListItem } from "schema-dts";

import { buildGuideSchema } from "./schema";
import { buildSiteUrl } from "./url";

interface GuideListEntry {
  category: string
  date: string
  description: string
  path: string
  title: string
  updatedAt?: string
}

interface GuidesItemListInput {
  authorId: string
  baseUrl: string
  guides: GuideListEntry[]
  image: string
  inLanguage: string
  publisherId: string
}

const buildGuidesItemList = ({
  authorId,
  baseUrl,
  guides,
  image,
  inLanguage,
  publisherId,
}: GuidesItemListInput): ItemList => {
  const itemListElement: ListItem[] = guides.map((guide, index) => {
    const pageUrl = buildSiteUrl(baseUrl, guide.path);
    const datePublished = new Date(`${guide.date}T00:00:00.000Z`)
      .toISOString();
    const dateModified = new Date(`${guide.updatedAt ?? guide.date}T00:00:00.000Z`)
      .toISOString();
    const article = buildGuideSchema({
      authorId,
      dateModified,
      datePublished,
      description: guide.description,
      headline: guide.title,
      image,
      inLanguage,
      publisherId,
      section: guide.category,
      type: "TechArticle",
      url: pageUrl,
    });

    return {
      "@type": "ListItem",
      "item": article,
      "position": index + 1,
    };
  });

  return {
    "@type": "ItemList",
    itemListElement,
  };
};

export { buildGuidesItemList, type GuideListEntry, type GuidesItemListInput };
