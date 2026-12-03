import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@components": path.resolve(import.meta.dirname, "website/src/components"),
      "@utils": path.resolve(import.meta.dirname, "website/src/utils"),
    },
  },
  test: {
    coverage: {
      include: [
        "api/src/constants/contact.ts",
        "api/src/definitions/contactMessage.ts",
        "api/src/utils/emailTemplatesService.ts",
        "api/src/utils/fileValidation.ts",
        "website/src/routes.ts",
      ],
      provider: "v8",
      reporter: [
        "text",
        "lcov",
      ],
      reportsDirectory: "coverage/core",
      thresholds: {
        branches: 45,
        functions: 60,
        lines: 60,
        statements: 60,
      },
    },
    environment: "node",
    include: [
      "api/src/**/*.test.ts",
      "cdk/lib/functions/**/*.test.ts",
      "tests/**/*.test.ts",
      "website/src/**/*.test.ts",
      "website/src/**/*.test.tsx",
    ],
  },
});
