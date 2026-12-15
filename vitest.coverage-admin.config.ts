import { createCoverageConfig } from "./vitest.coverage.base.ts";

export default createCoverageConfig({
  exclude: [
    "**/createMemoryStorage.ts",
    "**/createRecordingAdminApiClient.ts",
    "admin/src/i18n/**",
    "admin/src/pages/**",
  ],
  include: [
    "admin/src/**/*.ts",
  ],
  reportsDirectory: "coverage/unit-admin",
  thresholds: {
    branches: 80,
    functions: 85,
    statements: 85,
  },
});
