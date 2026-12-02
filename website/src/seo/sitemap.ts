import { type RouteDefinition } from "../routes";
import noindexPaths from "./noindex.json";
import { buildSiteUrl } from "./url";

interface SitemapEntry {
  lastmod?: string
  url: string
}

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const NON_INDEXABLE_PATHS = new Set(noindexPaths);

const isIndexablePath = (path: string): boolean =>
  !NON_INDEXABLE_PATHS.has(path);

const escapeXml = (value: string): string => value
  .replaceAll("&", "&amp;")
  .replaceAll("\"", "&quot;")
  .replaceAll("'", "&apos;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;");

const buildSitemapEntries = (
  hostName: string,
  routeList: RouteDefinition[],
  resolveLastmod: (path: string) => string | undefined,
): SitemapEntry[] => routeList
  .flatMap(route => Object.values(route.paths)
    .filter(path => isIndexablePath(path))
    .map(path => ({
      lastmod: resolveLastmod(path),
      url: buildSiteUrl(
        hostName,
        path,
      ),
    })));

const buildSitemapXml = (entries: SitemapEntry[]): string => {
  const urls = entries.map((entry) => {
    if (entry.lastmod && !ISO_DATE_PATTERN.test(entry.lastmod)) {
      throw new Error(`Invalid sitemap lastmod "${entry.lastmod}" for ${entry.url}. Expected YYYY-MM-DD.`);
    }

    const lines = [
      "  <url>",
      `    <loc>${escapeXml(entry.url)}</loc>`,
    ];

    if (entry.lastmod) {
      lines.push(`    <lastmod>${entry.lastmod}</lastmod>`);
    }

    lines.push("  </url>");

    return lines.join("\n");
  });

  return [
    "<?xml version=\"1.0\" encoding=\"UTF-8\"?>",
    "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">",
    ...urls,
    "</urlset>",
    "",
  ].join("\n");
};

export {
  buildSitemapEntries,
  buildSitemapXml,
  escapeXml,
  isIndexablePath,
  type SitemapEntry,
};
