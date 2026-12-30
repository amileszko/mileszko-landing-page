import fs from "node:fs";
import path from "node:path";

const root = path.resolve(
  import.meta.dirname,
  "..",
);
const clientRoot = path.join(
  root,
  "dist",
  "client",
);
const pathsFile = path.join(
  root,
  "src",
  "i18n",
  "pl",
  "paths.json",
);
const noindexFile = path.join(
  root,
  "src",
  "seo",
  "noindex.json",
);
const i18nDirectory = path.join(
  root,
  "src",
  "i18n",
  "pl",
);

const NDA_NAME_PATTERN = /\b(?:PwC|aveneo)\b/iu;
const MAX_TITLE_LENGTH = 72;
const MIN_DESCRIPTION_LENGTH = 50;
const MAX_DESCRIPTION_LENGTH = 170;

const failures = [];
const fail = (message) => {
  failures.push(message);
};

const readText = file => fs.readFileSync(
  file,
  "utf8",
);

const exists = file => fs.existsSync(file);

const decodeHtml = value => value
  .replaceAll("&quot;", "\"")
  .replaceAll("&#39;", "'")
  .replaceAll("&amp;", "&");

const stripScriptsAndStyles = html => html
  .replaceAll(/<script\b[\s\S]*?<\/script[^>]*>/giu, " ")
  .replaceAll(/<style\b[\s\S]*?<\/style[^>]*>/giu, " ");

const getAttribute = (tag, name) => {
  const match = tag.match(new RegExp(
    `(?<![a-zA-Z0-9_-])${name}="([^"]*)"`,
    "u",
  ));

  return match?.[1];
};

const getTags = (html, tagName) =>
  html.match(new RegExp(String.raw`<${tagName}\b[^>]*>`, "giu")) ?? [];

const htmlFileForPath = (pathname) => {
  if (pathname === "/") {
    return path.join(
      clientRoot,
      "index.html",
    );
  }

  if (pathname === "/404") {
    return path.join(
      clientRoot,
      "404.html",
    );
  }

  return path.join(
    clientRoot,
    pathname.replaceAll(
      /^\/+|\/+$/gu,
      "",
    ),
    "index.html",
  );
};

const decodePath = (value) => {
  try {
    return decodeURIComponent(value);
  }
  catch {
    return value;
  }
};

const staticFileForPath = pathname => path.join(
  clientRoot,
  decodePath(pathname)
    .replace(
      /^\/+/u,
      "",
    ),
);

const resolvesInternally = (pathname) => {
  const [cleanPath = ""] = pathname.split(/[?#]/u);

  if (cleanPath === "" || cleanPath === "/") {
    return exists(path.join(
      clientRoot,
      "index.html",
    ));
  }

  const extension = path.posix.extname(cleanPath);

  return extension ?
    exists(staticFileForPath(cleanPath)) :
    exists(htmlFileForPath(cleanPath)) ||
    exists(staticFileForPath(`${cleanPath}.html`));
};

const walk = directory => fs.readdirSync(
  directory,
  { withFileTypes: true },
)
  .flatMap((entry) => {
    const fullPath = path.join(
      directory,
      entry.name,
    );

    return entry.isDirectory() ? walk(fullPath) : [fullPath];
  });

const walkHtml = directory => walk(directory)
  .filter(file => file.endsWith(".html"));

const paths = JSON.parse(readText(pathsFile));
const noindexPaths = new Set(JSON.parse(readText(noindexFile)));

const isPagePath = value => typeof value === "string" &&
  value.startsWith("/") &&
  !value.includes("#") &&
  path.posix.extname(value) === "";

const collectPathValues = (value) => {
  if (typeof value === "string") {
    return [value];
  }

  if (value && typeof value === "object") {
    return Object.values(value)
      .flatMap(item => collectPathValues(item));
  }

  return [];
};

const expectedPaths = new Set(
  collectPathValues(paths)
    .filter(value => isPagePath(value)),
);

const expectedFiles = new Map(
  [...expectedPaths].map(pathname => [
    pathname,
    htmlFileForPath(pathname),
  ]),
);

const actualFiles = walkHtml(clientRoot);

const htmlPathFromFile = (file) => {
  const relative = path.relative(
    clientRoot,
    file,
  )
    .split(path.sep)
    .join("/");

  if (relative === "index.html") {
    return "/";
  }

  if (relative === "404.html") {
    return "/404";
  }

  return `/${relative.replace(/\/index\.html$/u, "")}`;
};

for (const [pathname, file] of expectedFiles) {
  if (!exists(file)) {
    fail(`missing prerendered HTML for ${pathname} (${path.relative(root, file)})`);
  }
}

for (const file of actualFiles) {
  const pathname = htmlPathFromFile(file);

  if (!expectedPaths.has(pathname)) {
    fail(`unexpected prerendered HTML ${pathname} (${path.relative(root, file)})`);
  }
}

const sitemapPath = path.join(
  clientRoot,
  "sitemap.xml",
);
const robotsPath = path.join(
  clientRoot,
  "robots.txt",
);
const llmsPath = path.join(
  clientRoot,
  "llms.txt",
);
const llmsFullPath = path.join(
  clientRoot,
  "llms-full.txt",
);

for (const file of [
  sitemapPath,
  robotsPath,
  llmsPath,
  llmsFullPath,
]) {
  if (!exists(file)) {
    fail(`missing build artifact ${path.relative(clientRoot, file)}`);
  }
}

const indexNowKey = (process.env.INDEXNOW_KEY ?? "").trim();

if (indexNowKey) {
  const indexNowPath = path.join(
    clientRoot,
    `${indexNowKey}.txt`,
  );

  if (exists(indexNowPath)) {
    const content = readText(indexNowPath);

    if (content.trim() !== indexNowKey) {
      fail(`IndexNow verification file ${indexNowKey}.txt has unexpected content`);
    }
  }
  else {
    fail(`missing IndexNow verification file ${indexNowKey}.txt`);
  }
}

if (failures.length > 0) {
  throw new Error(`SEO build check failed:\n${failures.join("\n")}`);
}

const sitemap = readText(sitemapPath);
const sitemapLocations = sitemap.matchAll(/<loc>([^<]+)<\/loc>/gu)
  .map(match => decodeHtml(match[1]))
  .toArray();
const origins = new Set(
  sitemapLocations.map(location => new URL(location).origin),
);

if (origins.size !== 1) {
  throw new Error(`sitemap.xml must use exactly one origin, found ${origins.size}`);
}

const [origin] = origins;

const namespaces = fs.readdirSync(i18nDirectory)
  .filter(fileName => fileName.endsWith(".json"))
  .map(fileName => fileName.replace(/\.json$/u, ""));
const unresolvedI18nPattern = new RegExp(
  String.raw`\b(?:${namespaces.join("|")}):[a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)+`,
  "u",
);
const interpolationPattern = /\{\{|\}\}/u;

const assertValidJsonLd = (
  value,
  label,
) => {
  if (typeof value === "number" && Number.isNaN(value)) {
    fail(`${label}: JSON-LD contains NaN`);
  }

  if (typeof value === "string" && /^(?:NaN|undefined)$/u.test(value)) {
    fail(`${label}: JSON-LD contains "${value}"`);
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      assertValidJsonLd(
        item,
        label,
      );
    }
  }
  else if (value && typeof value === "object") {
    for (const item of Object.values(value)) {
      assertValidJsonLd(
        item,
        label,
      );
    }
  }
};

const assertValidJsonLdTypes = (
  node,
  label,
) => {
  const types = node?.["@type"];

  if (!types) {
    fail(`${label}: JSON-LD node is missing @type`);
    return;
  }

  const typeList = Array.isArray(types) ? types : [types];

  if (
    typeList.length === 0 ||
    typeList.some(type => !(typeof type === "string" && type.length > 0))
  ) {
    fail(`${label}: JSON-LD node has an invalid @type`);
  }
};

const validatePage = (
  pathname,
  file,
) => {
  const html = readText(file);
  const label = path.relative(
    clientRoot,
    file,
  );
  const head = html.split("</head>")[0] ?? html;
  const isIndexable = !noindexPaths.has(pathname);

  const titles = head.match(/<title\b[^>]*>([\s\S]*?)<\/title>/giu) ?? [];

  if (titles.length === 1) {
    const title = titles[0].replaceAll(/^<title\b[^>]*>|<\/title>$/giu, "")
      .trim();

    if (title.length === 0) {
      fail(`${label}: empty <title>`);
    }

    if (title.length > MAX_TITLE_LENGTH) {
      fail(`${label}: title is ${title.length} chars (max ${MAX_TITLE_LENGTH})`);
    }
  }
  else {
    fail(`${label}: expected exactly one <title>, found ${titles.length}`);
  }

  const descriptions = getTags(
    head,
    "meta",
  )
    .filter(tag => getAttribute(
      tag,
      "name",
    ) === "description");

  if (descriptions.length === 1) {
    const description = decodeHtml(getAttribute(
      descriptions[0],
      "content",
    ) ?? "");

    if (
      description.length < MIN_DESCRIPTION_LENGTH ||
      description.length > MAX_DESCRIPTION_LENGTH
    ) {
      fail(`${label}: description is ${description.length} chars (expected ${MIN_DESCRIPTION_LENGTH}..${MAX_DESCRIPTION_LENGTH})`);
    }
  }
  else {
    fail(`${label}: expected exactly one meta description, found ${descriptions.length}`);
  }

  const h1Count = (html.match(/<h1(?:\s[^>]*)?>/giu) ?? []).length;

  if (h1Count !== 1) {
    fail(`${label}: expected exactly one <h1>, found ${h1Count}`);
  }

  const canonicals = getTags(
    head,
    "link",
  )
    .filter(tag => getAttribute(
      tag,
      "rel",
    ) === "canonical");
  const robotsMetas = getTags(
    head,
    "meta",
  )
    .filter(tag => getAttribute(
      tag,
      "name",
    ) === "robots");

  if (isIndexable) {
    const expectedCanonical = new URL(
      pathname,
      origin,
    ).href;

    if (canonicals.length === 1) {
      const href = decodeHtml(getAttribute(
        canonicals[0],
        "href",
      ) ?? "");

      if (href !== expectedCanonical) {
        fail(`${label}: canonical is ${href}, expected ${expectedCanonical}`);
      }
    }
    else {
      fail(`${label}: expected exactly one canonical, found ${canonicals.length}`);
    }

    if (robotsMetas.length > 0) {
      fail(`${label}: indexable page must not set a robots meta`);
    }
  }
  else {
    if (canonicals.length > 0) {
      fail(`${label}: noindex page must not set a canonical`);
    }

    if (robotsMetas.length === 1) {
      const content = (getAttribute(
        robotsMetas[0],
        "content",
      ) ?? "").toLowerCase();

      if (!content.includes("noindex") || !content.includes("nofollow")) {
        fail(`${label}: robots meta is "${content}", expected "noindex, nofollow"`);
      }
    }
    else {
      fail(`${label}: expected one noindex robots meta, found ${robotsMetas.length}`);
    }
  }

  const visible = stripScriptsAndStyles(html);
  const unresolvedI18n = visible.match(unresolvedI18nPattern);

  if (unresolvedI18n) {
    fail(`${label}: unresolved i18n key "${unresolvedI18n[0]}"`);
  }

  if (interpolationPattern.test(visible)) {
    fail(`${label}: unresolved interpolation braces`);
  }

  const jsonLdScripts = html.matchAll(
    /<script\b([^>]*)>([\s\S]*?)<\/script[^>]*>/giu,
  )
    .filter(match => getAttribute(
      match[1],
      "type",
    ) === "application/ld+json")
    .toArray();

  if (jsonLdScripts.length === 0) {
    fail(`${label}: missing JSON-LD`);
  }

  for (const script of jsonLdScripts) {
    if (
      pathname !== "/profil" &&
      NDA_NAME_PATTERN.test(script[2])
    ) {
      fail(`${label}: NDA employer name leaked into JSON-LD`);
    }

    let parsed;

    try {
      parsed = JSON.parse(script[2]);
    }
    catch (error) {
      fail(`${label}: invalid JSON-LD (${error.message})`);
      continue;
    }

    assertValidJsonLd(
      parsed,
      label,
    );

    if (parsed?.["@context"] !== "https://schema.org") {
      fail(`${label}: JSON-LD @context must be https://schema.org`);
    }

    const graph = parsed?.["@graph"];
    const schemaNodes = Array.isArray(graph) ?
      graph :
      [parsed];

    if (schemaNodes.length === 0) {
      fail(`${label}: JSON-LD has no schema node`);
    }

    for (const node of schemaNodes) {
      assertValidJsonLdTypes(
        node,
        label,
      );
    }
  }

  if (
    pathname !== "/profil" &&
    NDA_NAME_PATTERN.test(visible)
  ) {
    fail(`${label}: NDA employer name leaked into public HTML`);
  }

  const anchorTags = getTags(
    html,
    "a",
  );

  for (const tag of anchorTags) {
    const href = decodeHtml(getAttribute(
      tag,
      "href",
    ) ?? "");
    const isRelative = href.startsWith("/") && !href.startsWith("//");
    const isSameOriginAbsolute = href === origin ||
      href.startsWith(`${origin}/`);

    if (!isRelative && !isSameOriginAbsolute) {
      continue;
    }

    const internalPath = isRelative ?
      href :
      href.slice(origin.length) || "/";

    if (!resolvesInternally(internalPath)) {
      fail(`${label}: dead internal link ${href}`);
    }
  }

  for (const tag of getTags(
    head,
    "meta",
  )) {
    const property = getAttribute(
      tag,
      "property",
    );
    const name = getAttribute(
      tag,
      "name",
    );

    if (property === "og:image" || name === "twitter:image") {
      const imageUrl = decodeHtml(getAttribute(
        tag,
        "content",
      ) ?? "");

      if (!imageUrl.startsWith(`${origin}/`)) {
        fail(`${label}: ${property ?? name} does not match origin (${imageUrl})`);
        continue;
      }

      const imagePath = imageUrl.slice(origin.length);

      if (!resolvesInternally(imagePath)) {
        fail(`${label}: dead social image ${imagePath}`);
      }
    }

    if (property === "og:image:alt" || name === "twitter:image:alt") {
      const alt = decodeHtml(getAttribute(
        tag,
        "content",
      ) ?? "")
        .trim();

      if (alt.length === 0) {
        fail(`${label}: empty ${property ?? name}`);
      }
    }
  }

  for (const [tagName, attributeName] of [
    ["img", "src"],
    ["link", "href"],
    ["script", "src"],
  ]) {
    for (const tag of getTags(
      html,
      tagName,
    )) {
      const value = decodeHtml(getAttribute(
        tag,
        attributeName,
      ) ?? "");

      if (!value.startsWith("/") || value.startsWith("//")) {
        continue;
      }

      if (!resolvesInternally(value)) {
        fail(`${label}: dead internal asset ${value}`);
      }
    }
  }
};

for (const [pathname, file] of expectedFiles) {
  if (exists(file)) {
    validatePage(
      pathname,
      file,
    );
  }
}

const indexablePaths = expectedPaths.values()
  .filter(pathname => !noindexPaths.has(pathname))
  .map(pathname => new URL(
    pathname,
    origin,
  ).href)
  .toArray()
  .sort((left, right) => left.localeCompare(right));
const expectedSitemap = [...new Set(indexablePaths)]
  .sort((left, right) => left.localeCompare(right));
const actualSitemap = [...new Set(sitemapLocations)]
  .sort((left, right) => left.localeCompare(right));

if (JSON.stringify(expectedSitemap) !== JSON.stringify(actualSitemap)) {
  const missing = expectedSitemap.filter(url => !actualSitemap.includes(url));
  const extra = actualSitemap.filter(url => !expectedSitemap.includes(url));

  fail(`sitemap.xml does not match indexable routes (missing: ${missing.join(", ") || "none"}; extra: ${extra.join(", ") || "none"})`);
}

const robots = readText(robotsPath);

if (!robots.includes(`Sitemap: ${origin}/sitemap.xml`)) {
  fail("robots.txt does not reference sitemap.xml");
}

for (const match of robots.matchAll(/^Disallow:\s*(\S+)$/gmu)) {
  if (!match[1].startsWith("/")) {
    fail(`robots.txt has a malformed Disallow rule: ${match[1]}`);
  }
}

for (const file of [
  llmsPath,
  llmsFullPath,
]) {
  const content = readText(file);
  const links = content.matchAll(/\]\((https?:\/\/[^)\s]+)\)/gu)
    .map(match => match[1])
    .toArray();

  if (NDA_NAME_PATTERN.test(content)) {
    fail(`${path.relative(clientRoot, file)}: NDA employer name leaked`);
  }

  for (const link of links) {
    if (!link.startsWith(origin)) {
      continue;
    }

    const pathname = new URL(link).pathname;

    if (!resolvesInternally(pathname)) {
      fail(`${path.relative(clientRoot, file)}: dead internal link ${link}`);
    }
  }
}

console.log(`prerendered pages: ${expectedFiles.size}`);
console.log(`indexable pages: ${indexablePaths.length}`);
console.log(`noindex pages: ${noindexPaths.size}`);
console.log(`sitemap URLs: ${actualSitemap.length}`);
console.log(`llms.txt: ${exists(llmsPath) ?
  "ok" :
  "missing"}`);
console.log(`llms-full.txt: ${exists(llmsFullPath) ?
  "ok" :
  "missing"}`);

if (failures.length > 0) {
  throw new Error(`SEO build check failed:\n${failures.join("\n")}`);
}
