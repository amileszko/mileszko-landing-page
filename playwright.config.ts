import { defineConfig } from "@playwright/test";

export default defineConfig({
  expect: {
    timeout: 15_000,
    toHaveScreenshot: { maxDiffPixelRatio: 0.01 },
  },
  fullyParallel: true,
  projects: [
    {
      name: "desktop",
      use: {
        viewport: {
          height: 900,
          width: 1440,
        },
      },
    },
    {
      name: "mobile",
      use: {
        viewport: {
          height: 844,
          width: 390,
        },
      },
    },
    {
      name: "tablet",
      testMatch: /accessibility\.spec\.ts/,
      use: {
        viewport: {
          height: 1024,
          width: 768,
        },
      },
    },
    {
      name: "mobile-360",
      testMatch: /accessibility\.spec\.ts/,
      use: {
        viewport: {
          height: 800,
          width: 360,
        },
      },
    },
  ],
  reporter: [["list"]],
  snapshotPathTemplate:
    "{testDir}/__screenshots__/{projectName}/{arg}{ext}",
  testDir: "./tests/visual",
  timeout: 180_000,
  use: {
    baseURL: "http://127.0.0.1:4173",
    trace: "retain-on-failure",
  },
  webServer: [
    {
      command: "node tests/visual/server.mjs",
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
      url: "http://127.0.0.1:4173",
    },
    {
      command: "node tests/visual/admin-server.mjs",
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
      url: "http://127.0.0.1:4174",
    },
  ],
  workers: process.env.CI ? 2 : 5,
});
