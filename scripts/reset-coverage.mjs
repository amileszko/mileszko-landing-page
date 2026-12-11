import fs from "node:fs";

const target = process.argv.includes("--e2e") ?
  "coverage/raw-e2e" :
  "coverage";

fs.rmSync(
  target,
  {
    force: true,
    recursive: true,
  },
);
