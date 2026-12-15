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
    env: {
      VITE_ADMIN_API_URL: "http://127.0.0.1:4175",
      VITE_API_URL: "http://127.0.0.1:4175",
      VITE_HOST_NAME: "http://127.0.0.1:4173",
      VITE_WEBSITE_ORIGIN: "http://127.0.0.1:4173",
    },
    environment: "node",
    include: [
      "admin/src/**/*.test.ts",
      "admin/src/**/*.test.tsx",
      "api/src/**/*.test.ts",
      "cdk/**/*.test.ts",
      "packages/**/*.test.ts",
      "packages/**/*.test.tsx",
      "tests/**/*.test.ts",
      "website/src/**/*.test.ts",
      "website/src/**/*.test.tsx",
    ],
  },
});
