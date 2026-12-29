import { useTranslation } from "react-i18next";
import { type Graph, type ItemList, type Thing } from "schema-dts";
import { usePageContext } from "vike-react/usePageContext";

import { publicEnv } from "../../config/publicEnv";
import { businessProfile } from "../../constants/businessProfile";
import {
  getServicePublicPath,
  servicesCatalog,
} from "../../constants/servicesCatalog";
import { getPageNamespaces, getRouteByLogicalPath } from "../../routes";
import { buildGuidesItemList } from "../../seo/guides";
import { buildProjectsItemList } from "../../seo/projects";
import {
  type BreadcrumbItem,
  buildBreadcrumbSchema,
  buildBusinessSchema,
  buildFaqSchema,
  buildGuideSchema,
  buildOfferCatalogSchema,
  buildOwnerSchema,
  buildWebApplicationSchema,
  buildWebPageSchema,
  buildWebsiteSchema,
  type FaqItem,
  type OfferCatalogItem,
  type WebPageType,
} from "../../seo/schema";
import { buildServicePillarEntities } from "../../seo/servicePillar";
import { isIndexablePath } from "../../seo/sitemap";
import { buildSiteUrl } from "../../seo/url";
import { useGuideId } from "./useGuideId";

const TITLE_SEPARATOR = / [—–|] /u;

const SHORT_BREADCRUMB_KEYS: Record<string, string> = {
  "/about-me": "navigation:aboutMe",
  "/contact": "navigation:contact",
  "/guides": "navigation:guides",
  "/offer": "navigation:offer",
  "/pricing-configurator": "navigation:quoteShort",
  "/projects": "navigation:work",
};

interface FaqItemContent {
  answer: string
  question: string
}

interface GuideArticleContent {
  category: string
  date: string
  description: string
  faq: FaqItemContent[]
  title: string
  updatedAt?: string
}

interface GuideMetadata {
  article: GuideArticleContent
}

interface ProjectItemContent {
  id: string
  liveUrl: string
  name: string
  screenshot: string
  tagline: string
}

const capitalize = (value: string): string => {
  const firstCharacter = value.charAt(0)
    .toUpperCase();

  return `${firstCharacter}${value.slice(1)}`;
};

const cutTitle = (title: string): string =>
  title.split(TITLE_SEPARATOR)[0] ?? title;

const toPathname = (path: string): string => path.split(/[?#]/)[0] || "/";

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
  const guideId = useGuideId();

  const baseUrl = publicEnv.hostName;
  const pathname = toPathname(urlOriginal);
  const pageUrl = buildSiteUrl(baseUrl, pathname);
  const logicalPath = toPathname(urlLogical ?? urlOriginal);
  const route = getRouteByLogicalPath(logicalPath);
  const [namespace = "error"] = getPageNamespaces(logicalPath);
  const service = servicesCatalog.find(item => item.path === pathname);
  const isGuideArticle = logicalPath.startsWith("/guides/");
  const title = typeof config.title === "string" ?
    config.title :
    config.title?.(pageContext) ?? "";
  const description = typeof config.description === "string" ?
    config.description :
    config.description?.(pageContext) ?? "";
  const article = isGuideArticle ?
    t(
      `guideArticles:guideArticles.${guideId}.article`,
      { returnObjects: true },
    ) as GuideArticleContent :
    undefined;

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
    profiles: [
      t("paths:linkedinCompany"),
      t("paths:clutch"),
      t("paths:aleo"),
    ],
  });

  const website = buildWebsiteSchema({
    baseUrl,
    businessId: business["@id"],
    description: t("home:description"),
    inLanguage: locale,
  });

  const extraEntities: Thing[] = [];
  let pageType: WebPageType = "WebPage";
  let mainEntity: ItemList | undefined;
  let mainEntityId: string | undefined;
  let aboutId: string | undefined;

  if (logicalPath === "/") {
    extraEntities.push(buildFaqSchema(
      t("home:sections.faq.items", { returnObjects: true }) as FaqItem[],
    ));
  }
  else if (logicalPath === "/offer") {
    const catalogItems = servicesCatalog.flatMap((catalogService) => {
      const serviceUrl = buildSiteUrl(
        baseUrl,
        getServicePublicPath(catalogService),
      );
      const serviceOffers: OfferCatalogItem[] = [
        {
          billing: "project",
          description: catalogService.description,
          name: catalogService.entryTier.name,
          price: catalogService.entryTier.price,
          serviceName: catalogService.name,
          url: serviceUrl,
        },
      ];

      for (const tier of catalogService.tiers) {
        if (tier.priceFrom) {
          serviceOffers.push({
            billing: catalogService.billing,
            description: catalogService.description,
            name: tier.name,
            price: tier.priceFrom,
            serviceName: catalogService.name,
            url: serviceUrl,
          });
        }
      }

      return serviceOffers;
    });

    extraEntities.push(
      buildOfferCatalogSchema(
        t("offer:sections.packages.catalogName"),
        catalogItems,
        pageUrl,
      ),
      buildFaqSchema(
        t("offer:sections.faq.items", { returnObjects: true }) as FaqItem[],
      ),
    );
  }
  else if (logicalPath === "/pricing-configurator") {
    extraEntities.push(
      buildWebApplicationSchema({
        description: t("configurator:description"),
        inLanguage: locale,
        name: t("configurator:title"),
        url: pageUrl,
      }),
      buildFaqSchema(
        t("configurator:faq.items", { returnObjects: true }) as FaqItem[],
      ),
    );
  }
  else if (logicalPath === "/about-me") {
    pageType = "ProfilePage";
    aboutId = owner["@id"];
    mainEntityId = owner["@id"];
    extraEntities.push(buildFaqSchema(
      t("aboutMe:sections.fit.faqs", { returnObjects: true }) as FaqItem[],
    ));
  }
  else if (logicalPath === "/projects") {
    const projects = t(
      "projects:sections.projects.items",
      { returnObjects: true },
    ) as ProjectItemContent[];

    pageType = "CollectionPage";
    mainEntity = buildProjectsItemList({
      baseUrl,
      ownerId: owner["@id"],
      path: pathname,
      projects: projects.map(project => ({
        description: project.tagline,
        id: project.id,
        image: project.screenshot,
        liveUrl: project.liveUrl || undefined,
        name: project.name,
      })),
    });
    extraEntities.push(buildFaqSchema(
      t("projects:sections.faq.items", { returnObjects: true }) as FaqItem[],
    ));
  }
  else if (logicalPath === "/guides") {
    const metadata = t(
      "guideArticles:guideArticles",
      { returnObjects: true },
    ) as Record<string, GuideMetadata>;
    const guidePaths = t(
      "paths:guideArticles",
      { returnObjects: true },
    ) as Record<string, string>;

    pageType = "CollectionPage";
    mainEntity = buildGuidesItemList({
      authorId: owner["@id"],
      baseUrl,
      guides: Object.entries(guidePaths)
        .map(([
          id,
          path,
        ]) => ({
          category: metadata[id].article.category,
          date: metadata[id].article.date,
          description: metadata[id].article.description,
          path,
          title: metadata[id].article.title,
          updatedAt: metadata[id].article.updatedAt,
        })),
      image: buildSiteUrl(
        baseUrl,
        businessProfile.defaultOgImagePath,
      ),
      inLanguage: locale,
      publisherId: business["@id"],
    });
    extraEntities.push(buildFaqSchema(
      t("guides:sections.faq.items", { returnObjects: true }) as FaqItem[],
    ));
  }
  else if (logicalPath === "/contact") {
    pageType = "ContactPage";
    aboutId = business["@id"];
    mainEntityId = business["@id"];
    extraEntities.push(buildFaqSchema(
      t("contact:sections.faq.items", { returnObjects: true }) as FaqItem[],
    ));
  }
  else if (service) {
    const {
      faq,
      service: serviceSchema,
    } = buildServicePillarEntities({
      baseUrl,
      faqItems: t(
        `${namespace}:faq.items`,
        { returnObjects: true },
      ) as FaqItem[],
      serviceId: service.id,
    });

    extraEntities.push(
      serviceSchema,
      faq,
    );
  }
  else if (article) {
    const publishedAt = new Date(`${article.date}T00:00:00.000Z`)
      .toISOString();
    const modifiedAt = new Date(`${article.updatedAt ?? article.date}T00:00:00.000Z`)
      .toISOString();
    const guide = buildGuideSchema({
      authorId: owner["@id"],
      dateModified: modifiedAt,
      datePublished: publishedAt,
      description: article.description,
      headline: article.title,
      image: buildSiteUrl(
        baseUrl,
        businessProfile.defaultOgImagePath,
      ),
      inLanguage: locale,
      publisherId: business["@id"],
      section: article.category,
      type: "TechArticle",
      url: pageUrl,
    });

    mainEntityId = guide["@id"];
    extraEntities.push(
      guide,
      buildFaqSchema(article.faq),
    );
  }

  const breadcrumbItems: BreadcrumbItem[] = [];

  if (logicalPath !== "/" && route && isIndexablePath(pathname)) {
    breadcrumbItems.push({
      name: capitalize(t("navigation:logo.label")),
      url: buildSiteUrl(baseUrl, "/"),
    });

    if (isGuideArticle) {
      breadcrumbItems.push({
        name: t("navigation:guides"),
        url: buildSiteUrl(baseUrl, t("paths:guides")),
      });
    }

    if (service) {
      breadcrumbItems.push({
        name: t("navigation:offer"),
        url: buildSiteUrl(baseUrl, t("paths:offer")),
      });
    }

    breadcrumbItems.push({
      name: isGuideArticle && article ?
        article.title :
        (service?.name ??
          (SHORT_BREADCRUMB_KEYS[logicalPath] ?
            t(SHORT_BREADCRUMB_KEYS[logicalPath]) :
            cutTitle(t(`${namespace}:title`)))),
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
    ...(aboutId && { aboutId }),
    authorId: owner["@id"],
    breadcrumbId: breadcrumb?.["@id"],
    description,
    image: buildSiteUrl(
      baseUrl,
      businessProfile.defaultOgImagePath,
    ),
    inLanguage: locale,
    ...(mainEntity && { mainEntity }),
    ...(mainEntityId && { mainEntityId }),
    name: title,
    type: pageType,
    url: pageUrl,
    websiteId: website["@id"],
  });

  const graph: Graph = {
    "@context": "https://schema.org",
    "@graph": [
      owner,
      business,
      website,
      webPage,
      ...extraEntities,
      ...(breadcrumb ? [breadcrumb] : []),
    ],
  };

  return {
    business,
    graph,
    owner,
  };
};

export { useStructuredData };
