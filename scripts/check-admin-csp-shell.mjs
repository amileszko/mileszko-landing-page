import fs from "node:fs";
import path from "node:path";

const DEFAULT_HTML_PATHS = [
  "admin/dist/client/404.html",
  "admin/dist/client/index.html",
];
const argumentPath = process.argv[2];
const htmlPaths = argumentPath ? [argumentPath] : DEFAULT_HTML_PATHS;
const failures = [];

for (const htmlPath of htmlPaths) {
  const configPath = path.join(
    path.dirname(htmlPath),
    "config.js",
  );

  if (fs.existsSync(configPath)) {
    failures.push(`${configPath} must not be part of the admin build`);
  }

  if (!fs.existsSync(htmlPath)) {
    failures.push(`${htmlPath} is missing`);
    continue;
  }

  const html = fs.readFileSync(
    htmlPath,
    "utf8",
  );
  const inlineScripts = html.matchAll(
    /<script\b(?![^>]*\bsrc=)(?![^>]*type="application\/json")[^>]*>/giu,
  )
    .toArray();
  const inlineStyles = html.matchAll(/<style\b[^>]*>/giu)
    .toArray();

  if (inlineScripts.length > 0) {
    const tags = inlineScripts.map(match => match[0])
      .join(", ");

    failures.push(`${htmlPath}: ${tags}`);
  }

  if (inlineStyles.length > 0) {
    const tags = inlineStyles.map(match => match[0])
      .join(", ");

    failures.push(`${htmlPath}: ${tags}`);
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("no inline executable scripts or styles");
