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
    environment: "node",
    include: [
      "api/src/**/*.test.ts",
      "cdk/**/*.test.ts",
      "tests/**/*.test.ts",
      "website/src/**/*.test.ts",
      "website/src/**/*.test.tsx",
    ],
  },
});
