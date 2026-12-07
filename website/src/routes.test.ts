import { describe, expect, it } from "vitest";

import { servicesCatalog } from "./constants/servicesCatalog";
import footer from "./i18n/pl/footer.json";
import navigation from "./i18n/pl/navigation.json";
import plPaths from "./i18n/pl/paths.json";
import {
  getAllNamespaces,
  getLocalizedPath,
  getPageNamespaces,
  getRouteByLogicalPath,
  getRouteByPathname,
  routes,
  SHARED_NAMESPACES,
} from "./routes";
import { isIndexablePath } from "./seo/sitemap";

describe(
  "route configuration",
  () => {
    it(
      "has a unique Polish path and namespaces for every route",
      () => {
        const paths = routes.map(route => getLocalizedPath(
          route,
          "pl",
        ));

        expect(new Set(paths).size)
          .toBe(paths.length);
        expect(routes.every(route => route.namespaces.length > 0))
          .toBe(true);
      },
    );

    it(
      "resolves localized paths to their logical routes",
      () => {
        expect(getRouteByPathname("/")?.logicalPath)
          .toBe("/");
        expect(getRouteByPathname("/o-mnie")?.logicalPath)
          .toBe("/about-me");
        expect(getRouteByPathname(plPaths.articles["7-25-08-2025"])?.logicalPath)
          .toBe("/blog/7-25-08-2025");
      },
    );

    it(
      "keeps the unlisted profile out of navigation, footer and indexing",
      () => {
        expect(getRouteByPathname("/profil")?.logicalPath)
          .toBe("/profile");
        expect(getRouteByPathname("/dla-rekrutera"))
          .toBeUndefined();
        expect(JSON.stringify(navigation))
          .not.toContain("/profil");
        expect(JSON.stringify(footer))
          .not.toContain("/profil");
        expect(isIndexablePath("/profil"))
          .toBe(false);
      },
    );

    it(
      "resolves all article routes from paths.json",
      () => {
        const articleRoutes = routes.filter(route =>
          route.logicalPath.startsWith("/blog/"));

        expect(articleRoutes)
          .toHaveLength(Object.keys(plPaths.articles).length);
      },
    );

    it(
      "returns the route-specific namespace set",
      () => {
        expect(getPageNamespaces("/"))
          .toEqual([
            "home",
            "articles",
          ]);
        expect(getPageNamespaces("/blog/7-25-08-2025"))
          .toEqual([
            "blog",
            "articles",
          ]);
        expect(getPageNamespaces("/missing"))
          .toEqual(["error"]);
        expect(getPageNamespaces("/pricing-configurator?t=ai&p=voice_doc"))
          .toEqual([
            "configurator",
            "contact",
          ]);
      },
    );

    it(
      "includes shared and page namespaces for server initialization",
      () => {
        const namespaces = getAllNamespaces();

        expect(namespaces)
          .toEqual(expect.arrayContaining(SHARED_NAMESPACES));
        expect(namespaces)
          .toEqual(expect.arrayContaining([
            "home",
            "articles",
            "contact",
            "error",
          ]));
      },
    );

    it(
      "returns the logical route for prerendering",
      () => {
        expect(getRouteByLogicalPath("/projects")?.paths.pl)
          .toBe(plPaths.projects);
      },
    );

    it(
      "registers every service pillar path and namespace",
      () => {
        for (const service of servicesCatalog) {
          const route = getRouteByPathname(service.path);

          expect(route)
            .toBeDefined();
          expect(getPageNamespaces(route?.logicalPath ?? ""))
            .toHaveLength(1);
        }

        expect(routes.filter(route =>
          route.logicalPath.startsWith("/services/")))
          .toHaveLength(servicesCatalog.length);
      },
    );

    it(
      "no longer defines the retired /proces route",
      () => {
        expect(getRouteByLogicalPath("/process"))
          .toBeUndefined();
      },
    );
  },
);
