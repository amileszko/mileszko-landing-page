import "../styles.css";
import { useStructuredData } from "@components/hooks";
import { useGuideId } from "@components/hooks/useGuideId";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import { publicEnv } from "../config/publicEnv";
import { businessProfile } from "../constants/businessProfile";
import plPaths from "../i18n/pl/paths.json";
import { getRouteByLogicalPath } from "../routes";
import noindexPaths from "../seo/noindex.json";
import { buildSiteUrl } from "../seo/url";

const articlePaths = new Set(Object.values(plPaths.guideArticles));

interface GuideArticleOgData {
  article: {
    category: string
    date: string
    updatedAt?: string
  }
}

const Head = () => {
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
  const { graph } = useStructuredData();

  const hostName = publicEnv.hostName;
  const canonicalPath = urlOriginal.split(/[?#]/)[0] || "/";
  const canonicalUrl = buildSiteUrl(hostName, canonicalPath);
  const resolvedOgImage = typeof config.ogImage === "function" ?
    config.ogImage(pageContext) :
    config.ogImage;
  const imagePath = resolvedOgImage ?? businessProfile.defaultOgImagePath;
  const imageUrl = imagePath.startsWith("http") ?
    imagePath :
    buildSiteUrl(hostName, imagePath);
  const pageTitle = typeof config.title === "string" ?
    config.title :
    config.title?.(pageContext) ?? "";
  const imageAlt = resolvedOgImage && pageTitle ?
    pageTitle :
    businessProfile.defaultOgImageAlt;
  const isArticle = articlePaths.has(canonicalPath);
  const isErrorPage = !getRouteByLogicalPath(urlLogical ?? urlOriginal);
  const isNoindex = isErrorPage || noindexPaths.includes(canonicalPath);
  const article = isArticle ?
    t(
      `guideArticles:guideArticles.${guideId}`,
      { returnObjects: true },
    ) as GuideArticleOgData :
    undefined;
  const articleDate = article ?
    new Date(`${article.article.date}T00:00:00.000Z`)
      .toISOString() :
    undefined;
  const articleUpdatedAt = article ?
    new Date(`${article.article.updatedAt ?? article.article.date}T00:00:00.000Z`)
      .toISOString() :
    undefined;

  return (
    <>
      <meta content={imageUrl} property="og:image" />
      <meta content="1200" property="og:image:width" />
      <meta content="630" property="og:image:height" />
      <meta content={imageAlt} property="og:image:alt" />
      <meta content={imageUrl} name="twitter:image" />
      <meta content={imageAlt} name="twitter:image:alt" />
      <meta content="summary_large_image" name="twitter:card" />
      {!isNoindex && <meta content={canonicalUrl} property="og:url" />}
      <meta content={isArticle ? "article" : "website"} property="og:type" />
      {
        article && (
          <>
            <meta content={article.article.category} property="article:section" />
            <meta
              content={buildSiteUrl(hostName, businessProfile.ownerAboutPath)}
              property="article:author"
            />
            <meta content={articleDate} property="article:published_time" />
            <meta content={articleUpdatedAt} property="article:modified_time" />
          </>
        )
      }
      <meta content="pl_PL" property="og:locale" />
      <meta content={businessProfile.siteName} property="og:site_name" />
      <meta
        content="width=device-width,initial-scale=1,viewport-fit=cover"
        name="viewport"
      />
      {isNoindex && <meta content="noindex, nofollow" name="robots" />}
      {!isNoindex && <link href={canonicalUrl} rel="canonical" />}
      <link href="/sitemap.xml" rel="sitemap" type="application/xml" />
      <link href="/favicon.png" rel="icon" sizes="96x96" type="image/png" />
      <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
      <link href="/favicon.ico" rel="shortcut icon" />
      <link
        href="/apple-touch-icon.png"
        rel="apple-touch-icon"
        sizes="180x180"
      />
      <link
        href="/apple-touch-icon-precomposed.png"
        rel="apple-touch-icon-precomposed"
        sizes="180x180"
      />
      <meta content="Mileszko" name="apple-mobile-web-app-title" />
      <meta content="light" name="color-scheme" />
      <meta content="#F5F5F1" name="theme-color" />
      <link href="/site.webmanifest" rel="manifest" />
      <script type="application/ld+json">
        {JSON.stringify(graph)}
      </script>
    </>
  );
};

export { Head };
