import { type CreativeWork, type ItemList, type ListItem } from "schema-dts";

import { buildSiteUrl } from "./url";

interface ProjectSchemaEntry {
  description: string
  id: string
  image: string
  liveUrl?: string
  name: string
}

interface ProjectsItemListInput {
  baseUrl: string
  ownerId: string
  path: string
  projects: ProjectSchemaEntry[]
}

const buildProjectsItemList = ({
  baseUrl,
  ownerId,
  path,
  projects,
}: ProjectsItemListInput): ItemList => {
  const pageUrl = buildSiteUrl(baseUrl, path);
  const itemListElement: ListItem[] = projects.map((project, index) => {
    const isExternalLiveUrl = Boolean(
      project.liveUrl?.startsWith("http") &&
      !project.liveUrl.startsWith(baseUrl),
    );
    const caseStudyUrl = `${pageUrl}#${project.id}`;
    const work: CreativeWork = {
      "@type": "CreativeWork",
      "creator": { "@id": ownerId },
      "description": project.description,
      "image": buildSiteUrl(baseUrl, project.image),
      "name": project.name,
      "url": isExternalLiveUrl ? project.liveUrl : caseStudyUrl,
      ...(isExternalLiveUrl && { sameAs: project.liveUrl }),
    };

    return {
      "@type": "ListItem",
      "item": work,
      "position": index + 1,
    };
  });

  return {
    "@type": "ItemList",
    itemListElement,
  };
};

export {
  buildProjectsItemList,
  type ProjectSchemaEntry,
  type ProjectsItemListInput,
};
