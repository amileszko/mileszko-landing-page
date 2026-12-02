import { config as dotenvConfig } from "dotenv";
import fs from "node:fs";
import path from "node:path";

import { routes } from "./src/routes";
import lastmodSource from "./src/seo/lastmod.json";
import { buildRobotsTxt } from "./src/seo/robots";
import { buildSitemapEntries, buildSitemapXml } from "./src/seo/sitemap";

const OUTPUT_DIRECTORY = path.join("dist", "client");

dotenvConfig();

const hostName = process.env.HOST_NAME;

if (!hostName) {
  throw new Error("Missing environment variable: HOST_NAME");
}

const indexNowKey = (process.env.INDEXNOW_KEY ?? "")
  .trim();

if (indexNowKey && !/^[\dA-Za-z-]{8,128}$/.test(indexNowKey)) {
  throw new Error("INDEXNOW_KEY must be 8-128 characters: letters, digits or hyphens");
}

const lastmodByPath = lastmodSource as Record<string, string>;

const sitemapEntries = buildSitemapEntries(
  hostName,
  routes,
  path => lastmodByPath[path],
);

fs.writeFileSync(
  path.join(
    OUTPUT_DIRECTORY,
    "sitemap.xml",
  ),
  buildSitemapXml(sitemapEntries),
  "utf8",
);

fs.writeFileSync(
  path.join(
    OUTPUT_DIRECTORY,
    "robots.txt",
  ),
  buildRobotsTxt(hostName),
  "utf8",
);

if (indexNowKey) {
  fs.writeFileSync(
    path.join(
      OUTPUT_DIRECTORY,
      `${indexNowKey}.txt`,
    ),
    indexNowKey,
    "utf8",
  );
}

const indexPath = path.join(
  OUTPUT_DIRECTORY,
  "index.html",
);

let html = fs.readFileSync(
  indexPath,
  "utf8",
);

html = html.replace(
  "</head>",
  "<link rel=\"sitemap\" type=\"application/xml\" href=\"/sitemap.xml\" />\n</head>",
);

fs.writeFileSync(
  indexPath,
  html,
);

console.log(`sitemap.xml: ${sitemapEntries.length} URLs`);
console.log(`robots.txt: ${hostName}`);

if (indexNowKey) {
  console.log(`IndexNow key file: ${indexNowKey}.txt`);
}
