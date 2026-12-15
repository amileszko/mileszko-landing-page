import { createCoverageConfig } from "./vitest.coverage.base.ts";

export default createCoverageConfig({
  include: [
    "packages/configuration/src/**/*.ts",
    "packages/inbox/src/**/*.ts",
    "packages/contact/src/**/*.ts",
    "scripts/audit-dependencies.ts",
    "website/src/config/publicEnv.ts",
    "website/src/constants/consent.ts",
    "website/src/features/configurator/state.ts",
    "website/src/features/contact/api.ts",
    "website/src/routes.ts",
    "website/src/seo/**/*.ts",
    "website/src/utils/moneyUtils.ts",
  ],
  reportsDirectory: "coverage/unit-shared",
  thresholds: {
    branches: 80,
    functions: 85,
    statements: 85,
  },
});
