import baseConfig from "./stryker.config.mjs";

/** @type {import("@stryker-mutator/api/core").PartialStrykerOptions} */
export default {
  ...baseConfig,
  htmlReporter: { fileName: "reports/mutation-diff/index.html" },
  incrementalFile: "reports/stryker-diff-incremental.json",
  jsonReporter: { fileName: "reports/mutation-diff/mutation.json" },
};
