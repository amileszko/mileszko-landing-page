import fs from "node:fs";
import path from "node:path";

const htmlPath = process.argv[2] ?? "admin/dist/client/index.html";
const configPath = path.join(
  path.dirname(htmlPath),
  "config.js",
);

if (fs.existsSync(configPath)) {
  console.error(`${configPath} must not be part of the admin build`);
  process.exit(1);
}

const html = fs.readFileSync(htmlPath, "utf8");
const inlineScripts = html.matchAll(
  /<script\b(?![^>]*\bsrc=)(?![^>]*type="application\/json")[^>]*>/gi,
)
  .toArray();
const inlineStyles = html.matchAll(/<style\b[^>]*>/gi)
  .toArray();

if (inlineScripts.length > 0) {
  console.error(inlineScripts.map(match => match[0]));
  process.exit(1);
}

if (inlineStyles.length > 0) {
  console.error(inlineStyles.map(match => match[0]));
  process.exit(1);
}

console.log("no inline executable scripts or styles");
