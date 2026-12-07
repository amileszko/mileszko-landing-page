import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import {
  buildProjectsSchema,
  type ProjectsSchemaInput,
} from "../../../seo/projects";

const Head = () => {
  interface ProjectItem {
    id: string
    liveUrl: string
    name: string
    screenshot: string
    tagline: string
  }
  type FaqItem = ProjectsSchemaInput["faqItems"][number];
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const items = t(
    "projects:sections.projects.items",
    { returnObjects: true },
  ) as ProjectItem[];
  const faqItems = t(
    "projects:sections.faq.items",
    { returnObjects: true },
  ) as FaqItem[];

  const graph = buildProjectsSchema({
    baseUrl: import.meta.env.VITE_HOST_NAME,
    description: t("projects:description"),
    faqItems,
    path: t("paths:projects"),
    projects: items.map(item => ({
      description: item.tagline,
      id: item.id,
      image: item.screenshot,
      liveUrl: item.liveUrl || undefined,
      name: item.name,
    })),
    title: t("projects:title"),
  });

  return (
    <script type="application/ld+json">
      {JSON.stringify(graph)}
    </script>
  );
};

export default Head;
