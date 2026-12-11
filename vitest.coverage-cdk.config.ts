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
        "cdk/lib/testing/**",
      ],
      include: [
        "cdk/lib/**/*.{js,ts}",
      ],
      provider: "v8",
      reporter: [
        "text",
        "json-summary",
      ],
      reportsDirectory: "coverage/unit-cdk",
      thresholds: {
        branches: 75,
        functions: 77,
        statements: 80,
      },
    },
  },
});
