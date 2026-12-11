import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import strykerConfig from "../stryker.config.mjs";

const MUTATION_RANGE_PATTERN = /:\d+:\d+-\d+:\d+$/u;

const readGit = (args) => {
  const result = spawnSync(
    "git",
    args,
    { encoding: "utf8" },
  );

  if (result.status !== 0) {
    throw new Error(result.stderr.trim() || `git ${args.join(" ")} failed`);
  }

  return result.stdout.split("\n")
    .map(line => line.trim())
    .filter(Boolean);
};

const collectChangedFiles = baseRef => new Set([
  ...readGit([
    "diff",
    "--name-only",
    `${baseRef}...HEAD`,
  ]),
  ...readGit([
    "diff",
    "--name-only",
    "HEAD",
  ]),
  ...readGit([
    "ls-files",
    "--others",
    "--exclude-standard",
  ]),
]);

const stripMutationRange = pattern =>
  pattern.replace(MUTATION_RANGE_PATTERN, "");

const mutationRange = pattern =>
  MUTATION_RANGE_PATTERN.exec(pattern)?.[0] ?? "";

const includePatterns = strykerConfig.mutate
  .filter(pattern => !pattern.startsWith("!"));

const excludePatterns = strykerConfig.mutate
  .filter(pattern => pattern.startsWith("!"))
  .map(pattern => pattern.slice(1));

const mutationTargetFor = (file) => {
  const matchingPattern = includePatterns
    .find(pattern => path.matchesGlob(
      file,
      stripMutationRange(pattern),
    ));

  if (
    !matchingPattern ||
    excludePatterns.some(pattern => path.matchesGlob(file, pattern))
  ) {
    return;
  }

  return `${file}${mutationRange(matchingPattern)}`;
};

const runFullMutation = (reason) => {
  console.log(`${reason} Running full mutation baseline instead.`);

  const result = spawnSync(
    "pnpm",
    ["test:mutation"],
    { stdio: "inherit" },
  );

  process.exit(result.status ?? 1);
};

if (process.argv.includes("--full")) {
  runFullMutation("Full mutation requested.");
}

const baseRefs = [
  process.env.MUTATION_BASE_REF,
  "origin/main",
  "HEAD~1",
]
  .map(ref => ref?.trim())
  .filter((ref, index, refs) =>
    Boolean(ref) && refs.indexOf(ref) === index);

let changedFiles = new Set();
let hasGitHistory = false;

for (const baseRef of baseRefs) {
  try {
    readGit([
      "rev-parse",
      "--verify",
      baseRef,
    ]);
    hasGitHistory = true;
    changedFiles = collectChangedFiles(baseRef);

    if (changedFiles.size > 0) {
      break;
    }
  }
  catch { /* try the next base ref, then fall back to a full run */ }
}

if (!hasGitHistory && changedFiles.size === 0) {
  runFullMutation("No usable git history found.");
}

const targets = [...changedFiles]
  .filter(file => fs.existsSync(file))
  .map(file => mutationTargetFor(file))
  .filter(target => target !== undefined)
  .sort((left, right) => left.localeCompare(right));

if (targets.length === 0) {
  console.log("No changed files within the mutation scope.");
  process.exit(0);
}

console.log(`Mutating ${targets.length} changed file(s):`);
for (const target of targets) {
  console.log(`- ${target}`);
}

const result = spawnSync(
  "pnpm",
  [
    "exec",
    "stryker",
    "run",
    "stryker.diff.config.mjs",
    "--mutate",
    targets.join(","),
  ],
  { stdio: "inherit" },
);

process.exit(result.status ?? 1);
