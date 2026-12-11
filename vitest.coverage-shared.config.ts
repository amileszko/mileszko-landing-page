import { defineConfig } from "vitest/config";

import baseConfig from "./vitest.config.ts";

export default defineConfig({
  resolve: baseConfig.resolve,
  test: {
    ...baseConfig.test,
    coverage: {
      exclude: [
        "**/*.d.ts",
        "**/*.test.{js,ts,tsx}",
        "**/node_modules/**",
        "**/types.ts",
      ],
      include: [
        "packages/contracts/src/**/*.ts",
        "scripts/audit-dependencies.ts",
        "website/src/constants/consent.ts",
        "website/src/features/configurator/state.ts",
        "website/src/routes.ts",
        "website/src/seo/**/*.ts",
        "website/src/utils/moneyUtils.ts",
      ],
      provider: "v8",
      reporter: [
        "text",
        "json-summary",
      ],
      reportsDirectory: "coverage/unit-shared",
      thresholds: {
        branches: 80,
        functions: 85,
        statements: 85,
      },
    },
  },
});
