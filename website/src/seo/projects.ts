import {
  type CollectionPage,
  type Graph,
  type ItemList,
  type ListItem,
  type SoftwareApplication,
} from "schema-dts";

import { buildFaqSchema, type FaqItem } from "./schema";
import { buildSiteUrl } from "./url";

interface ProjectSchemaEntry {
  description: string
  id: string
  image: string
  liveUrl?: string
  name: string
}

interface ProjectsSchemaInput {
  baseUrl: string
  description: string
  faqItems: FaqItem[]
  path: string
  projects: ProjectSchemaEntry[]
  title: string
}

const buildProjectsSchema = ({
  baseUrl,
  description,
  faqItems,
  path,
  projects,
  title,
}: ProjectsSchemaInput): Graph => {
  const pageUrl = buildSiteUrl(baseUrl, path);
  const itemListElement: ListItem[] = projects.map((project, index) => {
    const application: SoftwareApplication = {
      "@type": "SoftwareApplication",
      "applicationCategory": "BusinessApplication",
      "description": project.description,
      "image": buildSiteUrl(baseUrl, project.image),
      "name": project.name,
      "operatingSystem": "Web",
      "url": project.liveUrl ?? `${pageUrl}#${project.id}`,
    };

    return {
      "@type": "ListItem",
      "item": application,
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
    description,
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

export { buildProjectsSchema, type ProjectsSchemaInput };
