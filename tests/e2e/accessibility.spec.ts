import { AxeBuilder } from "@axe-core/playwright";

import { expectNoA11yViolations } from "./a11y";
import { expect, test } from "./fixtures";
import { mockAdminInbox } from "./helpers/adminApiMock";
import { publicRoutes } from "./routes";

test.describe.configure({ mode: "serial" });

const wcagTags = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
];

const summarizeViolations = (results: Awaited<ReturnType<AxeBuilder["analyze"]>>) => results.violations.map(
  violation => ({
    help: violation.help,
    id: violation.id,
    impact: violation.impact,
    nodes: violation.nodes.map(node => node.target),
  }),
);

test(
  "public routes have no accessibility violations",
  async ({ page }) => {
    test.setTimeout(120_000);

    const failures: {
      route: string
      violations: ReturnType<typeof summarizeViolations>
    }[] = [];

    const scan = async (route: string) => {
      const response = await page.goto(
        route,
        { waitUntil: "load" },
      );

      expect(response?.status())
        .toBe(200);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() => {
        let element = document.querySelector('[role="dialog"]');

        if (!element) {
          return true;
        }

        while (element && element !== document.body) {
          if (getComputedStyle(element).opacity !== "1") {
            return false;
          }

          element = element.parentElement;
        }

        return true;
      });
      await page.evaluate(async () => {
        const animations = Promise.all(
          document.getAnimations()
            .map(animation => animation.finished),
        );
        const timeout = new Promise((resolve) => {
          setTimeout(resolve, 2000);
        });

        await Promise.race([
          animations,
          timeout,
        ]);
      });

      const results = await new AxeBuilder({ page })
        .withTags(wcagTags)
        .analyze();
      const violations = summarizeViolations(results);

      if (violations.length > 0) {
        failures.push({
          route,
          violations,
        });
      }
    };

    await scan("/");

    const accept = page.getByRole(
      "button",
      { name: "Zaakceptuj wszystkie" },
    );

    if (await accept.isVisible()) {
      await accept.click();
    }

    for (const route of publicRoutes()) {
      if (route !== "/") {
        await scan(route);
      }
    }

    expect(
      failures,
      JSON.stringify(
        failures,
        undefined,
        2,
      ),
    )
      .toEqual([]);
  },
);

const configuratorDetail = {
  attachments: [
    {
      filename: "specyfikacja.pdf",
      id: "a-a11y-1",
      url: "https://files.example.com/specyfikacja.pdf",
    },
  ],
  message: {
    Direction: "inbound",
    From: "anna@example.com",
    MessageId: "m-race-1",
    Metadata: {
      configuration: {
        lineItems: [
          {
            label: "Płatności",
            priceDeltaLabel: "+ 8 000 zł",
          },
        ],
        moduleTitle: "Aplikacja MVP",
        resumeUrl: "http://127.0.0.1:4173/wycena?t=mvp",
        totalLabel: "63 500 zł",
      },
      cooperation: "MVP",
    },
    ReceivedAt: "2026-12-09T10:00:00.000Z",
    Subject: "First race message",
    Text: "Proszę o wycenę opisaną w konfiguratorze.",
    To: "kontakt@b2b.mileszko.pl",
  },
};

test(
  "admin list has no accessibility violations",
  async ({ adminInbox, page }) => {
    await mockAdminInbox(page);
    await adminInbox.goto();
    await expect(adminInbox.messageButton(/First race message/))
      .toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await expectNoA11yViolations(
      page,
      "admin list",
    );
  },
);

test(
  "admin detail with a reply form has no accessibility violations",
  async ({ adminInbox, page }) => {
    await mockAdminInbox(page);
    await adminInbox.goto();
    await adminInbox.openMessage(/First race message/);
    await expect(adminInbox.replyForm)
      .toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await expectNoA11yViolations(
      page,
      "admin detail with reply form",
    );
  },
);

test(
  "admin detail with a dossier has no accessibility violations",
  async ({ adminInbox, page }) => {
    await mockAdminInbox(
      page,
      { detailBody: () => configuratorDetail },
    );
    await adminInbox.goto();
    await adminInbox.openMessage(/First race message/);
    await expect(adminInbox.configurationDossier)
      .toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await expectNoA11yViolations(
      page,
      "admin detail with dossier",
    );
  },
);

test(
  "admin delete confirmation dialog has no accessibility violations",
  async ({ adminInbox, page }) => {
    await mockAdminInbox(page);
    await adminInbox.goto();
    await adminInbox.openMessage(/First race message/);
    await expect(adminInbox.deleteButton)
      .toBeVisible();
    await adminInbox.deleteButton.click();
    await expect(adminInbox.deleteDialog)
      .toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await expectNoA11yViolations(
      page,
      "admin delete confirmation dialog",
    );
  },
);

test(
  "admin login retry has no accessibility violations",
  async ({ adminInbox, page }) => {
    await adminInbox.goto("?error=access_denied");
    await expect(adminInbox.retryLoginButton)
      .toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await expectNoA11yViolations(
      page,
      "admin login retry",
    );
  },
);
