import { AxeBuilder } from "@axe-core/playwright";

import { expect, test } from "./fixtures";
import { publicRoutes } from "./routes";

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
