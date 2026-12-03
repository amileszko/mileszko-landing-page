import { config as dotenvConfig } from "dotenv";
import fs from "node:fs";
import path from "node:path";

import { buildLlmsFullTxt, buildLlmsTxt } from "./src/seo/llms";
import { buildLlmsContent, type LlmsSourceData } from "./src/seo/llmsContent";

const ARTICLES_DIRECTORY = path.join("src", "i18n", "pl", "articles");
const NAMESPACES_DIRECTORY = path.join("src", "i18n", "pl");
const OUTPUT_DIRECTORY = path.join("dist", "client");

dotenvConfig();

const hostName = process.env.HOST_NAME;

if (!hostName) {
  throw new Error("Missing environment variable: HOST_NAME");
}

const readJson = (filePath: string): unknown =>
  JSON.parse(fs.readFileSync(
    filePath,
    "utf8",
  ));

const readNamespace = (namespace: string): unknown => readJson(path.join(
  NAMESPACES_DIRECTORY,
  `${namespace}.json`,
));

const articles = Object.fromEntries(
  fs.readdirSync(ARTICLES_DIRECTORY)
    .filter(fileName => fileName.endsWith(".json"))
    .map(fileName => [
      fileName.replace(/\.json$/, ""),
      readJson(path.join(
        ARTICLES_DIRECTORY,
        fileName,
      )),
    ]),
) as LlmsSourceData["articles"];

const content = buildLlmsContent(
  {
    aboutMe: readNamespace("aboutMe") as LlmsSourceData["aboutMe"],
    articles,
    configurator: readNamespace("configurator") as LlmsSourceData["configurator"],
    contact: readNamespace("contact") as LlmsSourceData["contact"],
    navigation: readNamespace("navigation") as LlmsSourceData["navigation"],
    paths: readNamespace("paths") as LlmsSourceData["paths"],
    projects: readNamespace("projects") as LlmsSourceData["projects"],
  },
  hostName,
);

fs.writeFileSync(
  path.join(
    OUTPUT_DIRECTORY,
    "llms.txt",
  ),
  buildLlmsTxt(content),
  "utf8",
);

fs.writeFileSync(
  path.join(
    OUTPUT_DIRECTORY,
    "llms-full.txt",
  ),
  buildLlmsFullTxt(content),
  "utf8",
);

console.log(`llms.txt: ${content.services.length} services, ${content.featuredCaseStudies.length} featured cases, ${content.guides.length} guides`);
console.log(`llms-full.txt: ${content.caseStudies.length} cases, ${content.guides.length} guides`);
