import { config as dotenvConfig } from "dotenv";
import fs from "node:fs";
import path from "node:path";

dotenvConfig();

const hostName = process.env.HOST_NAME;
const indexNowKey = process.env.INDEXNOW_KEY;

if (!hostName || !indexNowKey) {
  throw new Error("Missing environment variables: HOST_NAME and INDEXNOW_KEY");
}

const sitemapPath = path.join(
  "dist",
  "client",
  "sitemap.xml",
);

if (!fs.existsSync(sitemapPath)) {
  throw new Error(`Missing ${sitemapPath}. Run the website build first.`);
}

const urlList = fs.readFileSync(
  sitemapPath,
  "utf8",
)
  .matchAll(/<loc>([^<]+)<\/loc>/g)
  .map(match => match[1])
  .toArray();

if (urlList.length === 0) {
  throw new Error(`No URLs found in ${sitemapPath}`);
}

const siteUrl = new URL(hostName);

const response = await fetch(
  "https://api.indexnow.org/indexnow",
  {
    body: JSON.stringify({
      host: siteUrl.host,
      key: indexNowKey,
      keyLocation: `${siteUrl.origin}/${indexNowKey}.txt`,
      urlList,
    }),
    headers: { "content-type": "application/json; charset=utf-8" },
    method: "POST",
  },
);

console.log(`IndexNow: ${urlList.length} URLs submitted, HTTP ${response.status}`);

if (!response.ok) {
  process.exitCode = 1;
}
