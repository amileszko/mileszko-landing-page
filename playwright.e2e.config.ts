import { defineConfig } from "@playwright/test";

export default defineConfig({
  expect: {
    timeout: 15_000,
  },
  fullyParallel: true,
  projects: [
    {
      name: "desktop-chromium",
      testIgnore: /\.mobile\.spec\.ts$/,
      use: {
        viewport: {
          height: 900,
          width: 1440,
        },
      },
    },
    {
      name: "mobile-chromium",
      testMatch: /\.mobile\.spec\.ts$/,
      use: {
        hasTouch: true,
        isMobile: true,
        viewport: {
          height: 844,
          width: 390,
        },
      },
    },
  ],
  reporter: [["list"]],
  testDir: "./tests/e2e",
  testMatch: /.*\.spec\.ts$/,
  timeout: 60_000,
  use: {
    baseURL: "http://127.0.0.1:4173",
    trace: "retain-on-failure",
  },
  webServer: [
    {
      command: "pnpm exec tsx tests/e2e/website-server.mjs",
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
      url: "http://127.0.0.1:4173",
    },
    {
      command: "pnpm exec tsx tests/e2e/admin-server.mjs",
      reuseExistingServer: !process.env.E2E_ADMIN_ROOT && !process.env.CI,
      timeout: 30_000,
      url: "http://127.0.0.1:4174",
    },
    {
      command: "pnpm exec tsx tests/e2e/local-api-server.ts",
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
      url: "http://127.0.0.1:4175/__test__/health",
    },
  ],
  workers: process.env.CI ? 2 : 5,
});
