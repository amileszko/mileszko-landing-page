import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const ALLOWED_BUILD_ONLY_PACKAGES = new Set([
  "brace-expansion",
  "defu",
  "glob",
  "ip-address",
  "js-yaml",
  "minimatch",
  "nanoid",
  "picomatch",
  "postcss",
  "postcss-selector-parser",
  "source-map-js",
  "tar",
  "whatwg-encoding",
  "yaml",
]);

interface Advisory {
  module_name: string
  severity: string
}

interface AuditLogger {
  error: (message: string) => void
  log: (message: string) => void
  warn: (message: string) => void
}

interface AuditOptions {
  isCi: boolean
  logger?: AuditLogger
  retries?: number
  runAudit?: () => string
  sleep?: (milliseconds: number) => Promise<void>
}

const runPnpmAudit = (): string => {
  try {
    return execFileSync(
      "pnpm",
      [
        "audit",
        "--json",
      ],
      {
        encoding: "utf8",
        maxBuffer: 10 * 1024 * 1024,
      },
    );
  }
  catch (error) {
    const stdout = (error as { stdout?: unknown }).stdout;

    if (typeof stdout === "string" && stdout.trim().length > 0) {
      return stdout;
    }

    throw error;
  }
};

const parseAdvisories = (output: string): Advisory[] => {
  const parsed: unknown = JSON.parse(output || "{}");

  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Unexpected pnpm audit output: expected a JSON object");
  }

  const record = parsed as Record<string, unknown>;

  if (record.error) {
    const details = record.error as { code?: unknown, message?: unknown };
    let summary = JSON.stringify(record.error);

    if (typeof details.message === "string") {
      summary = details.message;
    }
    else if (typeof details.code === "string") {
      summary = details.code;
    }

    throw new Error(`pnpm audit failed: ${summary}`);
  }

  const advisories = record.advisories;

  if (
    advisories === null ||
    typeof advisories !== "object" ||
    Array.isArray(advisories)
  ) {
    throw new Error("Unexpected pnpm audit output: missing advisories object");
  }

  return Object.values(advisories as Record<string, Advisory>);
};

const formatBlocking = (advisories: Advisory[]): string[] => {
  const blocking = advisories.filter(advisory =>
    (advisory.severity === "critical" || advisory.severity === "high") &&
    !ALLOWED_BUILD_ONLY_PACKAGES.has(advisory.module_name));

  return blocking.map(advisory =>
    `${advisory.severity}: ${advisory.module_name}`);
};

const defaultSleep = (milliseconds: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, milliseconds));

const isCiEnvironment = (
  environment: Record<string, string | undefined> = process.env,
): boolean =>
  environment.CI === "true" ||
  Boolean(environment.CODEBUILD_BUILD_ID);

const runDependencyAudit = async ({
  isCi,
  logger = console,
  retries = 2,
  runAudit = runPnpmAudit,
  sleep = defaultSleep,
}: AuditOptions): Promise<number> => {
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const advisories = parseAdvisories(runAudit());
      const blocking = formatBlocking(advisories);

      if (blocking.length > 0) {
        logger.error("New high/critical dependency advisories:");
        for (const entry of blocking) {
          logger.error(`- ${entry}`);
        }

        return 1;
      }

      logger.log(
        `Dependency audit passed; ${advisories.length} advisory entries remain, all in the documented build-only allowlist.`,
      );

      return 0;
    }
    catch (error) {
      lastError = error;

      if (attempt < retries) {
        await sleep(500 * (attempt + 1));
      }
    }
  }

  const message = lastError instanceof Error ?
    lastError.message :
    "unknown audit error";

  if (isCi) {
    logger.error(`Dependency audit could not complete; failing closed: ${message}`);

    return 1;
  }

  logger.warn(`Dependency audit could not complete; skipping locally: ${message}`);

  return 0;
};

const setExitCode = (code: number): void => {
  process.exitCode = code;
};

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  setExitCode(await runDependencyAudit({
    isCi: isCiEnvironment(),
  }));
}

export { isCiEnvironment, runDependencyAudit };
export type { Advisory, AuditLogger, AuditOptions };
