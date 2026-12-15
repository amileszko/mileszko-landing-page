import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";

const [entryPoint, outfile] = process.argv.slice(2);

if (!entryPoint || !outfile) {
  throw new Error(
    "Usage: node scripts/buildHandler.mjs <entryPoint> <outfile>",
  );
}

const outputDirectory = path.dirname(outfile);

for (const staleFile of [
  "index.js",
  "index.cjs",
]) {
  fs.rmSync(
    path.join(outputDirectory, staleFile),
    { force: true },
  );
}

await build({
  banner: {
    js: [
      "import { createRequire as __esmCreateRequire } from \"node:module\";",
      "const require = __esmCreateRequire(import.meta.url);",
    ].join(" "),
  },
  bundle: true,
  entryPoints: [entryPoint],
  format: "esm",
  minify: true,
  outfile,
  platform: "node",
  target: "node26",
});
