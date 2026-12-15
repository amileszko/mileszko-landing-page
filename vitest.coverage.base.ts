import { defineConfig } from "vitest/config";

import baseConfig from "./vitest.config.ts";

const baseCoverageExclude = [
  "**/*.d.ts",
  "**/*.test.{js,ts,tsx}",
  "**/node_modules/**",
  "**/types.ts",
];

interface CoverageConfigOptions {
  exclude?: string[]
  include: string[]
  reportsDirectory: string
  thresholds: CoverageThresholds
}

interface CoverageThresholds {
  branches: number
  functions: number
  statements: number
}

const createCoverageConfig = ({
  exclude = [],
  include,
  reportsDirectory,
  thresholds,
}: CoverageConfigOptions) => defineConfig({
  resolve: baseConfig.resolve,
  test: {
    ...baseConfig.test,
    coverage: {
      exclude: [
        ...baseCoverageExclude,
        ...exclude,
      ],
      include,
      provider: "v8",
      reporter: [
        "text",
        "json-summary",
      ],
      reportsDirectory,
      thresholds,
    },
  },
});

export { createCoverageConfig };
