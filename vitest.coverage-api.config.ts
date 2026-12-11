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
        "api/src/**/*.{ts,tsx}",
      ],
      provider: "v8",
      reporter: [
        "text",
        "json-summary",
      ],
      reportsDirectory: "coverage/unit-api",
      thresholds: {
        branches: 80,
        functions: 85,
        statements: 85,
      },
    },
  },
});
