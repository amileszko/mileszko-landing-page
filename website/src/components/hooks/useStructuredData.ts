import { useTranslation } from "react-i18next";
import { type Graph, type Thing } from "schema-dts";
import { usePageContext } from "vike-react/usePageContext";

import { businessProfile } from "../../constants/businessProfile";
import { getPageNamespaces, getRouteByLogicalPath } from "../../routes";
import {
  type BreadcrumbItem,
  buildBreadcrumbSchema,
  buildBusinessSchema,
  buildOwnerSchema,
  buildWebPageSchema,
  buildWebsiteSchema,
} from "../../seo/schema";
import { isIndexablePath } from "../../seo/sitemap";
import { useArticleId } from "./useArticleId";

const TITLE_SEPARATOR = / [—–|] /u;

const capitalize = (value: string): string => {
  const firstCharacter = value.charAt(0)
    .toUpperCase();

  return `${firstCharacter}${value.slice(1)}`;
};

const cutTitle = (title: string): string =>
  title.split(TITLE_SEPARATOR)[0] ?? title;

const useStructuredData = () => {
  const pageContext = usePageContext();
  const {
    config,
    locale,
    urlLogical,
    urlOriginal,
  } = pageContext;
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const articleId = useArticleId();

  const baseUrl = import.meta.env.VITE_HOST_NAME;
  const pageUrl = `${baseUrl}${urlOriginal}`;
  const title = typeof config.title === "string" ?
    config.title :
    config.title?.(pageContext) ?? "";
  const description = typeof config.description === "string" ?
    config.description :
    config.description?.(pageContext) ?? "";

  const owner = buildOwnerSchema({
    baseUrl,
    email: t("paths:email"),
    jobTitle: t("common:structuredData.owner.jobTitle"),
    name: t("common:structuredData.owner.name"),
    profiles: [
      t("paths:github"),
      t("paths:linkedin"),
    ],
  });

  const business = buildBusinessSchema({
    baseUrl,
    email: t("paths:email"),
    ownerId: owner["@id"],
  });

  const website = buildWebsiteSchema({
    baseUrl,
    businessId: business["@id"],
    description: t("home:description"),
    inLanguage: locale,
  });

  const breadcrumbItems: BreadcrumbItem[] = [];
  const logicalPath = urlLogical ?? urlOriginal;

  const hasKnownRoute = Boolean(getRouteByLogicalPath(logicalPath));

  if (logicalPath !== "/" && hasKnownRoute && isIndexablePath(urlOriginal)) {
    const isArticle = logicalPath.startsWith("/blog/");
    const isService = logicalPath.startsWith("/services/");

    breadcrumbItems.push({
      name: capitalize(t("navigation:logo.label")),
      url: `${baseUrl}/`,
    });

    if (isArticle) {
      breadcrumbItems.push({
        name: capitalize(t("navigation:blog")),
        url: `${baseUrl}${t("paths:blog")}`,
      });
    }

    if (isService) {
      breadcrumbItems.push({
        name: capitalize(t("navigation:offer")),
        url: `${baseUrl}${t("paths:offer")}`,
      });
    }

    const [namespace = "error"] = getPageNamespaces(logicalPath);
    const currentName = isArticle ?
      t(`articles:articles.${articleId}.article.title`) :
      cutTitle(t(`${namespace}:title`));

    breadcrumbItems.push({
      name: currentName,
      url: pageUrl,
    });
  }

  const breadcrumb = breadcrumbItems.length > 0 ?
    buildBreadcrumbSchema(
      pageUrl,
      breadcrumbItems,
    ) :
    undefined;

  const webPage = buildWebPageSchema({
    authorId: owner["@id"],
    breadcrumbId: breadcrumb?.["@id"],
    description,
    image: `${baseUrl}${businessProfile.defaultOgImagePath}`,
    inLanguage: locale,
    name: title,
    url: pageUrl,
    websiteId: website["@id"],
  });

  const entities: Thing[] = [
    owner,
    business,
    website,
    webPage,
  ];

  if (breadcrumb) {
    entities.push(breadcrumb);
  }

  const graph: Graph = {
    "@context": "https://schema.org",
    "@graph": entities,
  };

  return {
    breadcrumb,
    business,
    entities,
    graph,
    owner,
    webPage,
    website,
  };
};

export { useStructuredData };
