import { describe, expect, it } from "vitest";

import { type RouteDefinition, routes } from "../routes";
import lastmod from "./lastmod.json";
import {
  buildSitemapEntries,
  buildSitemapXml,
  escapeXml,
  isIndexablePath,
} from "./sitemap";

const buildRoute = (
  logicalPath: string,
  path: string,
): RouteDefinition => ({
  logicalPath,
  namespaces: ["home"],
  paths: { pl: path },
});

const hostName = "https://mileszko.pl";

describe(
  "sitemap generation",
  () => {
    it(
      "excludes non-indexable and 404 paths",
      () => {
        const routeList = [
          buildRoute(
            "/",
            "/",
          ),
          buildRoute(
            "/404",
            "/404",
          ),
          buildRoute(
            "/profile",
            "/profil",
          ),
          buildRoute(
            "/offer",
            "/oferta",
          ),
        ];
        const lastmodByPath = new Map([
          ["/", "2026-11-27"],
          ["/oferta", "2025-10-27"],
        ]);

        expect(buildSitemapEntries(
          hostName,
          routeList,
          path => lastmodByPath.get(path),
        ))
          .toEqual([
            {
              lastmod: "2026-11-27",
              url: "https://mileszko.pl/",
            },
            {
              lastmod: "2025-10-27",
              url: "https://mileszko.pl/oferta",
            },
          ]);
      },
    );

    it(
      "uses a path-level lastmod resolver when provided",
      () => {
        expect(buildSitemapEntries(
          "https://mileszko.pl/",
          [buildRoute(
            "/offer",
            "/oferta",
          )],
          () => "2026-02-03",
        ))
          .toEqual([{
            lastmod: "2026-02-03",
            url: "https://mileszko.pl/oferta",
          }]);
      },
    );

    it(
      "renders only loc and a real YYYY-MM-DD lastmod",
      () => {
        const xml = buildSitemapXml([
          {
            lastmod: "2026-01-02",
            url: "https://mileszko.pl/",
          },
          { url: "https://mileszko.pl/oferta" },
        ]);

        expect(xml)
          .toBe([
            "<?xml version=\"1.0\" encoding=\"UTF-8\"?>",
            "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">",
            "  <url>",
            "    <loc>https://mileszko.pl/</loc>",
            "    <lastmod>2026-01-02</lastmod>",
            "  </url>",
            "  <url>",
            "    <loc>https://mileszko.pl/oferta</loc>",
            "  </url>",
            "</urlset>",
            "",
          ].join("\n"));
        expect(xml)
          .not.toContain("changefreq");
        expect(xml)
          .not.toContain("priority");
      },
    );

    it(
      "rejects timestamps that are not plain dates",
      () => {
        expect(() => buildSitemapXml([{
          lastmod: "2026-11-29T19:35:58.059Z",
          url: "https://mileszko.pl/",
        }]))
          .toThrow("Expected YYYY-MM-DD");
      },
    );

    it(
      "escapes XML special characters",
      () => {
        expect(escapeXml("https://mileszko.pl/?a=1&b=\"2\"<x>"))
          .toBe("https://mileszko.pl/?a=1&amp;b=&quot;2&quot;&lt;x&gt;");
      },
    );
  },
);

describe(
  "indexability policy",
  () => {
    it(
      "hides the 404 and unlisted profile paths",
      () => {
        expect(isIndexablePath("/404"))
          .toBe(false);
        expect(isIndexablePath("/profil"))
          .toBe(false);
        expect(isIndexablePath("/oferta"))
          .toBe(true);
      },
    );
  },
);

describe(
  "lastmod map",
  () => {
    it(
      "covers every indexable route path and no others",
      () => {
        const indexablePaths = routes
          .flatMap(route => Object.values(route.paths))
          .filter(path => isIndexablePath(path))
          .sort((a, b) => a.localeCompare(b));

        expect(Object.keys(lastmod)
          .sort((a, b) => a.localeCompare(b)))
          .toEqual(indexablePaths);
      },
    );

    it(
      "never marks a URL as both noindex and indexable",
      () => {
        const overlappingPaths = Object.keys(lastmod)
          .filter(path => !isIndexablePath(path));

        expect(overlappingPaths)
          .toEqual([]);
      },
    );

    it(
      "stores only real YYYY-MM-DD dates",
      () => {
        const invalidDates = Object.entries(lastmod)
          .filter(([, date]) => !/^\d{4}-\d{2}-\d{2}$/.test(date))
          .map(([path]) => path);

        expect(invalidDates)
          .toEqual([]);
      },
    );
  },
);
