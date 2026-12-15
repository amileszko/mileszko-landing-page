import {
  type APIRequestContext,
  test as base,
  expect,
  type Page,
  type Request,
} from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";

import {
  type AdminInboxPage,
  createAdminInboxPage,
} from "./pages/adminInboxPage";

interface ConsoleGuard {
  adminInbox: AdminInboxPage
  apiRequest: APIRequestContext
  apiSessionId: string
  consoleErrors: string[]
  coverage: boolean
  expectedConsoleErrors: (RegExp | string)[]
}

const test = base.extend<ConsoleGuard>({
  adminInbox: [
    async ({ page }, use) => {
      await use(createAdminInboxPage(page));
    },
    { auto: false },
  ],
  apiRequest: [
    async ({ apiSessionId, playwright }, use) => {
      const request = await playwright.request.newContext({
        extraHTTPHeaders: { "x-e2e-session": apiSessionId },
      });

      await use(request);
      await request.dispose();
    },
    { auto: false },
  ],
  apiSessionId: [
    async ({ context }, use, testInfo) => {
      const sessionId = `test-${testInfo.testId}`;

      await context.setExtraHTTPHeaders({
        "x-e2e-session": sessionId,
      });
      await use(sessionId);
    },
    { auto: true },
  ],
  consoleErrors: [
    async ({ expectedConsoleErrors, page }, use) => {
      const consoleErrors: string[] = [];

      page.on(
        "pageerror",
        (error) => {
          consoleErrors.push(`pageerror: ${error.message}`);
        },
      );
      page.on(
        "console",
        (message) => {
          if (message.type() === "error") {
            consoleErrors.push(`console.error: ${message.text()}`);
          }
        },
      );
      await page.route(
        "**://www.googletagmanager.com/**",
        route => route.fulfill({
          body: "globalThis.dataLayer = globalThis.dataLayer || [];",
          contentType: "text/javascript",
          status: 200,
        }),
      );
      await page.addInitScript(() => {
        globalThis.addEventListener(
          "securitypolicyviolation",
          (event) => {
            console.error(
              `CSP violation: ${event.violatedDirective} ${event.blockedURI}`,
            );
          },
        );
      });

      await use(consoleErrors);

      const unexpected = consoleErrors.filter(message =>
        expectedConsoleErrors.every(pattern =>
          typeof pattern === "string" ?
            !message.includes(pattern) :
            !pattern.test(message)));

      expect(
        unexpected,
        `Unexpected browser errors:\n${unexpected.join("\n")}`,
      )
        .toEqual([]);
    },
    { auto: true },
  ],
  coverage: [
    async ({ browserName, page }, use, testInfo) => {
      if (
        browserName !== "chromium" ||
        process.env.E2E_COVERAGE !== "1"
      ) {
        await use(false);
        return;
      }

      const collectedEntries: Awaited<ReturnType<
        typeof page.coverage.stopJSCoverage
      >> = [];
      let hasLoadedDocument = false;
      let flushQueue = Promise.resolve();

      const flushCoverage = () => {
        flushQueue = (async () => {
          await flushQueue;
          collectedEntries.push(...(await page.coverage.stopJSCoverage()));
          await page.coverage.startJSCoverage({ resetOnNavigation: false });
        })();

        return flushQueue;
      };
      const flushBeforeNavigation = (request: Request) => {
        if (
          !request.isNavigationRequest() ||
          request.frame() !== page.mainFrame()
        ) {
          return;
        }

        if (!hasLoadedDocument) {
          hasLoadedDocument = true;
          return;
        }

        void flushCoverage();
      };

      page.on(
        "request",
        flushBeforeNavigation,
      );
      await page.coverage.startJSCoverage({ resetOnNavigation: false });
      await use(true);
      page.off(
        "request",
        flushBeforeNavigation,
      );

      await flushQueue;
      collectedEntries.push(...(await page.coverage.stopJSCoverage()));

      const entries = collectedEntries.filter((entry) => {
        try {
          const url = new URL(entry.url);

          return (
            url.pathname.endsWith(".js") &&
            (
              url.origin === "http://127.0.0.1:4173" ||
              url.origin === "http://127.0.0.1:4174"
            )
          );
        }
        catch {
          return false;
        }
      });
      const outputDirectory = path.resolve("coverage/raw-e2e");
      const titleSlug = testInfo.title.replaceAll(
        /[^a-z0-9]+/giu,
        "-",
      )
        .slice(
          0,
          60,
        );

      await fs.mkdir(
        outputDirectory,
        { recursive: true },
      );
      await fs.writeFile(
        path.join(
          outputDirectory,
          `${testInfo.testId}-${titleSlug}.json`,
        ),
        JSON.stringify(entries),
      );
    },
    { auto: true },
  ],
  expectedConsoleErrors: [
    [],
    { option: true },
  ],
});

const dismissConsent = async (page: Page): Promise<void> => {
  const accept = page.getByRole(
    "button",
    { name: "Zaakceptuj wszystkie" },
  );

  try {
    await accept.waitFor({
      state: "visible",
      timeout: 3000,
    });
  }
  catch {
    return;
  }

  await accept.click();
  await expect(accept)
    .toBeHidden();
};

export { dismissConsent, expect, test };
