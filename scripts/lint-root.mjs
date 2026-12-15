import { spawnSync } from "node:child_process";
import fs from "node:fs";

const workspaceConfig = fs.readFileSync(
  "pnpm-workspace.yaml",
  "utf8",
);
const [, packageBlock = ""] = /^packages:\s*\n((?:\s+-.*\n)+)/mu.exec(
  workspaceConfig,
) ?? [];
const workspacePatterns = packageBlock
  .split("\n")
  .map(line => line.replace(/^\s+-\s*/u, "")
    .trim())
  .filter(Boolean);

if (workspacePatterns.length === 0) {
  throw new Error("No workspace packages found in pnpm-workspace.yaml.");
}

const ignorePatterns = workspacePatterns.map((pattern) => {
  const normalized = pattern.replace(/\/+$/u, "");

  return normalized.endsWith("/*") ?
    `${normalized.slice(0, -1)}/**` :
    `${normalized}/**`;
});

const result = spawnSync(
  "pnpm",
  [
    "exec",
    "eslint",
    ...ignorePatterns.flatMap(pattern => [
      "--ignore-pattern",
      pattern,
    ]),
    ...process.argv.slice(2),
    ".",
  ],
  { stdio: "inherit" },
);

process.exit(result.status ?? 1);
