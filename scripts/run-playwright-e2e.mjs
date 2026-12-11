import { spawnSync } from "node:child_process";

const args = process.argv.slice(2)
  .filter(argument => argument !== "--");
const result = spawnSync(
  "pnpm",
  [
    "exec",
    "playwright",
    "test",
    "--config",
    "playwright.e2e.config.ts",
    ...args,
  ],
  { stdio: "inherit" },
);

process.exit(result.status ?? 1);
