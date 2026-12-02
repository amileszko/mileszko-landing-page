import "../styles.css";
import { usePageContext } from "vike-react/usePageContext";

import { businessProfile } from "../constants/businessProfile";
import { getRouteByLogicalPath } from "../routes";
import noindexPaths from "../seo/noindex.json";

const Head = () => {
  const {
    urlLogical,
    urlOriginal,
  } = usePageContext();

  const hostName = import.meta.env.VITE_HOST_NAME;
  const canonicalUrl = `${hostName}${urlOriginal}`;
  const imageUrl = `${hostName}${businessProfile.defaultOgImagePath}`;
  const isArticle = urlOriginal.startsWith("/blog/");
  const isErrorPage = !getRouteByLogicalPath(urlLogical ?? urlOriginal);
  const isNoindex = isErrorPage || noindexPaths.includes(urlOriginal);

  return (
    <>
      <meta content={imageUrl} property="og:image" />
      <meta content={imageUrl} name="twitter:image" />
      <meta content="summary_large_image" name="twitter:card" />
      <meta content={canonicalUrl} property="og:url" />
      <meta content={isArticle ? "article" : "website"} property="og:type" />
      <meta content="pl_PL" property="og:locale" />
      <meta content={businessProfile.siteName} property="og:site_name" />
      {isNoindex && <meta content="noindex, nofollow" name="robots" />}
      <meta
        content="width=device-width,initial-scale=1,viewport-fit=cover"
        name="viewport"
      />
      <link href={canonicalUrl} rel="canonical" />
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
      <meta content="#F5F5F1" name="theme-color" />
      <link href="/site.webmanifest" rel="manifest" />
      <link
        as="font"
        crossOrigin="anonymous"
        href="/fonts/inter-normal-latin-ext.woff2"
        rel="preload"
        type="font/woff2"
      />
      <link
        as="font"
        crossOrigin="anonymous"
        href="/fonts/inter-normal-latin.woff2"
        rel="preload"
        type="font/woff2"
      />
      <link
        as="font"
        crossOrigin="anonymous"
        href="/fonts/jetbrains-mono-latin-ext.woff2"
        rel="preload"
        type="font/woff2"
      />
      <link
        as="font"
        crossOrigin="anonymous"
        href="/fonts/jetbrains-mono-latin.woff2"
        rel="preload"
        type="font/woff2"
      />
    </>
  );
};

export { Head };
