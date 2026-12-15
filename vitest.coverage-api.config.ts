import { createCoverageConfig } from "./vitest.coverage.base.ts";

export default createCoverageConfig({
  include: [
    "api/src/**/*.{ts,tsx}",
  ],
  reportsDirectory: "coverage/unit-api",
  thresholds: {
    branches: 80,
    functions: 85,
    statements: 85,
  },
});
