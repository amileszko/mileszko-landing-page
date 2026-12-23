import plPaths from "./i18n/pl/paths.json";

type Locale = "pl";

interface RouteDefinition {
  logicalPath: string
  namespaces: string[]
  paths: Record<Locale, string>
}

const SHARED_NAMESPACES = [
  "paths",
  "common",
  "navigation",
  "footer",
  "cookies",
];

const pageRoutes: RouteDefinition[] = [
  {
    logicalPath: "/",
    namespaces: ["home", "guideArticles"],
    paths: { pl: plPaths.home },
  },
  {
    logicalPath: "/404",
    namespaces: ["error"],
    paths: { pl: plPaths["404"] },
  },
  {
    logicalPath: "/about-me",
    namespaces: ["aboutMe"],
    paths: { pl: plPaths.aboutMe },
  },
  {
    logicalPath: "/guides",
    namespaces: [
      "guides",
      "guideArticles",
    ],
    paths: { pl: plPaths.guides },
  },
  {
    logicalPath: "/contact",
    namespaces: ["contact"],
    paths: { pl: plPaths.contact },
  },
  {
    logicalPath: "/profile",
    namespaces: ["profile"],
    paths: { pl: plPaths.profile },
  },
  {
    logicalPath: "/offer",
    namespaces: ["offer"],
    paths: { pl: plPaths.offer },
  },
  {
    logicalPath: "/pricing-configurator",
    namespaces: [
      "configurator",
      "contact",
      "guideArticles",
    ],
    paths: { pl: plPaths.pricingConfigurator },
  },
  {
    logicalPath: "/services/mvp-app",
    namespaces: ["serviceMvp", "guideArticles"],
    paths: { pl: plPaths.serviceMvp },
  },
  {
    logicalPath: "/services/ai-automation",
    namespaces: ["serviceAi", "guideArticles"],
    paths: { pl: plPaths.serviceAi },
  },
  {
    logicalPath: "/services/app-rescue",
    namespaces: ["serviceRescue", "guideArticles"],
    paths: { pl: plPaths.serviceRescue },
  },
  {
    logicalPath: "/services/app-cost-audit",
    namespaces: ["serviceAudit", "guideArticles"],
    paths: { pl: plPaths.serviceAudit },
  },
  {
    logicalPath: "/services/tech-advisory",
    namespaces: ["serviceAdvisory", "guideArticles"],
    paths: { pl: plPaths.serviceAdvisory },
  },
  {
    logicalPath: "/policies/cookies-policy",
    namespaces: ["cookiesPolicy"],
    paths: { pl: plPaths.cookiesPolicy },
  },
  {
    logicalPath: "/policies/privacy-policy",
    namespaces: ["privacyPolicy"],
    paths: { pl: plPaths.privacyPolicy },
  },
  {
    logicalPath: "/projects",
    namespaces: ["projects"],
    paths: { pl: plPaths.projects },
  },
];

const guideRoutes: RouteDefinition[] = Object.entries(plPaths.guideArticles)
  .map(([
    guideId,
    path,
  ]) => ({
    logicalPath: `/guides/${guideId}`,
    namespaces: [
      "guides",
      "guideArticles",
    ],
    paths: { pl: path },
  }));

const routes: RouteDefinition[] = [
  ...pageRoutes,
  ...guideRoutes,
];

const getRouteByPathname = (pathname: string) => {
  return routes.find(route => Object.values(route.paths)
    .includes(pathname));
};

const getRouteByLogicalPath = (logicalPath: string) => {
  return routes.find(route => route.logicalPath === logicalPath);
};

const getLocalizedPath = (
  route: RouteDefinition,
  locale: Locale,
) => route.paths[locale];

const getPageNamespaces = (logicalPath: string): string[] => {
  const [logicalPathname = "/"] = logicalPath.split(/[?#]/);

  return getRouteByLogicalPath(logicalPathname)?.namespaces ?? ["error"];
};

const getAllNamespaces = (): string[] => {
  return [
    ...SHARED_NAMESPACES,
    ...new Set(
      routes.flatMap(route => route.namespaces),
    ),
  ];
};

export {
  getAllNamespaces,
  getLocalizedPath,
  getPageNamespaces,
  getRouteByLogicalPath,
  getRouteByPathname,
  type Locale,
  type RouteDefinition,
  routes,
  SHARED_NAMESPACES,
};
