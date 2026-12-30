import createCoverageReport from "monocart-coverage-reports";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { transformWithOxc } from "vite";

const ROOT = process.cwd();
const RAW_DIR = "coverage/raw-e2e";
const OUTPUT_DIR = "coverage/e2e";
const E2E_HOSTNAME = "127.0.0.1";

const MODULE_TARGETS = {
  admin: {
    distDirectory: "admin/dist/client",
    label: "admin/",
    port: "4174",
    sourceDirectory: "admin/src",
    thresholds: {
      branches: 81,
      functions: 85,
      statements: 80,
    },
  },
  ui: {
    label: "packages/ui/",
    sourceDirectory: "packages/ui/src",
    thresholds: {
      branches: 72,
      functions: 93,
      statements: 49,
    },
  },
  website: {
    distDirectory: "website/dist/client",
    label: "website/",
    port: "4173",
    sourceDirectory: "website/src",
    thresholds: {
      branches: 58,
      functions: 60,
      statements: 40,
    },
  },
};

const moduleSourcePrefix = module => `${module.sourceDirectory}/`;
const MODULE_SOURCE_DIRECTORIES = Object.values(MODULE_TARGETS)
  .map(module => module.sourceDirectory);
const E2E_ORIGIN_PREFIXES = Object.values(MODULE_TARGETS)
  .filter(module => module.port)
  .map(module => `http://${E2E_HOSTNAME}:${module.port}/`);
const SOURCE_MAP_ROOTS = new Map(
  Object.values(MODULE_TARGETS)
    .filter(module => module.distDirectory && module.port)
    .map(module => [module.port, module.distDirectory]),
);

const METRICS = [
  "statements",
  "branches",
  "functions",
];

const normalizeSourcePath = (sourcePath) => {
  let normalized = sourcePath;

  if (normalized.startsWith("file:")) {
    normalized = new URL(normalized).pathname;
  }

  if (path.isAbsolute(normalized)) {
    normalized = path.relative(
      ROOT,
      normalized,
    );
  }

  return normalized.replaceAll("\\", "/")
    .replace(
      /^\.\//,
      "",
    );
};

const isDataOrDeclarationFile = normalized =>
  normalized.endsWith(".json") ||
  normalized.endsWith(".d.ts") ||
  normalized.endsWith("/types.ts");

const isTestSupportModule = normalized =>
  normalized.endsWith("/createMemoryStorage.ts") ||
  normalized.endsWith("/createRecordingAdminApiClient.ts");

const isTranslationModule = normalized =>
  normalized.startsWith("admin/src/i18n/") ||
  normalized.startsWith("website/src/i18n/");

const isStaticAssetModule = normalized =>
  normalized.startsWith("website/src/assets/") ||
  normalized.startsWith("website/src/styles/");

const isVikeConfigModule = normalized =>
  (
    normalized.startsWith("admin/src/pages/") ||
    normalized.startsWith("website/src/pages/")
  ) &&
  normalized.endsWith("+config.ts");

const SERVER_ONLY_MODULES = new Set([
  "admin/src/pages/+Head.tsx",
  "admin/src/pages/+onCreateGlobalContext.server.ts",
  "admin/src/pages/+title.ts",
  "website/src/components/hooks/index.ts",
  "website/src/components/hooks/useStructuredData.ts",
  "website/src/constants/businessProfile.ts",
  "website/src/pages/(guideArticles)/+onBeforePrerenderStart.ts",
  "website/src/pages/+Head.tsx",
  "website/src/pages/+onCreateGlobalContext.server.ts",
  "website/src/pages/+onPrerenderStart.ts",
]);

const isServerOnlyModule = normalized =>
  SERVER_ONLY_MODULES.has(normalized) ||
  normalized.startsWith("website/src/seo/") ||
  (
    normalized.startsWith("website/src/pages/") &&
    normalized.endsWith("+ogImage.ts")
  );

const isExcludedSource = normalized =>
  isDataOrDeclarationFile(normalized) ||
  isTestSupportModule(normalized) ||
  isTranslationModule(normalized) ||
  isStaticAssetModule(normalized) ||
  isVikeConfigModule(normalized) ||
  isServerOnlyModule(normalized);

const isIncludedSource = (sourcePath) => {
  const normalized = normalizeSourcePath(sourcePath);

  return !isExcludedSource(normalized) &&
    Object.values(MODULE_TARGETS)
      .some(module =>
        normalized.startsWith(moduleSourcePrefix(module)));
};

const sourceMapResolver = async (url) => {
  const parsed = new URL(url);
  const sourceRoot = SOURCE_MAP_ROOTS.get(parsed.port);

  if (
    sourceRoot === undefined ||
    parsed.hostname !== E2E_HOSTNAME
  ) {
    return;
  }

  const mapPath = path.join(
    ROOT,
    sourceRoot,
    decodeURIComponent(parsed.pathname),
  );

  if (!fs.existsSync(mapPath)) {
    return;
  }

  const sourceMap = JSON.parse(
    await fsp.readFile(
      mapPath,
      "utf8",
    ),
  );
  const mapDirectory = path.dirname(mapPath);

  sourceMap.sources = sourceMap.sources.map(source =>
    source.startsWith("webpack:") ?
      source :
      path.resolve(
        mapDirectory,
        source,
      ));
  sourceMap.sourceRoot = "";

  return sourceMap;
};

const loadEntries = async () => {
  const files = await fsp.readdir(RAW_DIR);
  const entries = [];

  for (const file of files) {
    if (!file.endsWith(".json")) {
      continue;
    }

    const fileEntries = JSON.parse(
      await fsp.readFile(
        path.join(
          RAW_DIR,
          file,
        ),
        "utf8",
      ),
    );

    entries.push(...fileEntries);
  }

  return entries;
};

const summarize = (results) => {
  const modules = Object.fromEntries(
    Object.keys(MODULE_TARGETS)
      .map(key => [
        key,
        {
          files: 0,
          metrics: Object.fromEntries(
            METRICS.map(metric => [
              metric,
              {
                covered: 0,
                total: 0,
              },
            ]),
          ),
        },
      ]),
  );

  for (const file of results.files) {
    const normalized = normalizeSourcePath(file.sourcePath);
    const entry = Object.entries(MODULE_TARGETS)
      .find(([
        ,
        module,
      ]) =>
        normalized.startsWith(moduleSourcePrefix(module)));

    if (!entry) {
      continue;
    }

    const summary = modules[entry[0]];

    summary.files++;

    for (const metric of METRICS) {
      summary.metrics[metric].covered += file.summary[metric].covered;
      summary.metrics[metric].total += file.summary[metric].total;
    }
  }

  return Object.fromEntries(
    Object.entries(modules)
      .map(([
        key,
        module,
      ]) => [
        key,
        {
          files: module.files,
          metrics: Object.fromEntries(
            METRICS.map((metric) => {
              const value = module.metrics[metric];

              return [
                metric,
                {
                  ...value,
                  pct: value.total === 0 ?
                    0 :
                    Number((100 * value.covered / value.total)
                      .toFixed(2)),
                },
              ];
            }),
          ),
        },
      ]),
  );
};

const printSummary = (summary) => {
  console.log("\nE2E coverage by module:");

  for (const [
    key,
    data,
  ] of Object.entries(summary)) {
    const cells = METRICS.map(metric =>
      `${metric} ${data.metrics[metric].pct}%`);

    console.log(`${MODULE_TARGETS[key].label.padEnd(14)} ${cells.join("  ")}  (${data.files} files)`);
  }
};

const enforceThresholds = (summary) => {
  const failures = [];

  for (const [
    key,
    module,
  ] of Object.entries(MODULE_TARGETS)) {
    for (const metric of METRICS) {
      const actual = summary[key].metrics[metric].pct;
      const expected = module.thresholds[metric];

      if (actual < expected) {
        failures.push(
          `${module.label} ${metric}: ${actual}% < ${expected}%`,
        );
      }
    }
  }

  if (failures.length > 0) {
    throw new Error(`E2E coverage thresholds failed:\n${failures.join("\n")}`);
  }
};

const entries = await loadEntries();

if (entries.length === 0) {
  throw new Error(
    "No Playwright coverage data found. Run E2E_COVERAGE=1 pnpm build:e2e and E2E_COVERAGE=1 pnpm test:e2e first.",
  );
}

const allSourceFilter = filePath =>
  /\.(?:js|jsx|ts|tsx)$/u.test(filePath) &&
  !(
    filePath.endsWith(".d.ts") ||
    /\.test\.(?:js|jsx|ts|tsx)$/u.test(filePath)
  );

const transformAllSource = async (entry) => {
  const filePath = fileURLToPath(entry.url);
  const result = await transformWithOxc(
    entry.source,
    filePath,
    { sourcemap: true },
  );

  entry.source = result.code;
  entry.sourceMap = result.map;
};

const report = createCoverageReport({
  all: {
    dir: MODULE_SOURCE_DIRECTORIES,
    filter: allSourceFilter,
    transformer: transformAllSource,
  },
  baseDir: ROOT,
  clean: true,
  entryFilter: entry =>
    E2E_ORIGIN_PREFIXES.some(prefix => entry.url.startsWith(prefix)),
  logging: "error",
  outputDir: OUTPUT_DIR,
  outputFilter: file => isIncludedSource(file.sourcePath),
  reports: [
    ["v8", { outputFile: "index.html" }],
    ["lcovonly", { file: "lcov.info" }],
  ],
  sourceMapResolver,
  sourcePath: normalizeSourcePath,
});

await report.add(entries);

const results = await report.generate();

if (!results) {
  throw new Error("No E2E coverage report was generated.");
}

const summary = summarize(results);

printSummary(summary);
enforceThresholds(summary);

await fsp.writeFile(
  path.join(
    OUTPUT_DIR,
    "coverage-summary.json",
  ),
  `${JSON.stringify(
    summary,
    undefined,
    2,
  )}\n`,
);
