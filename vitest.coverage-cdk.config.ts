import { createCoverageConfig } from "./vitest.coverage.base.ts";

export default createCoverageConfig({
  exclude: [
    "cdk/lib/testing/**",
  ],
  include: [
    "cdk/lib/**/*.{js,ts}",
  ],
  reportsDirectory: "coverage/unit-cdk",
  thresholds: {
    branches: 75,
    functions: 77,
    statements: 80,
  },
});
