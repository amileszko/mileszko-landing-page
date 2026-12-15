import { AxeBuilder } from "@axe-core/playwright";
import { type Page } from "@playwright/test";

import { expect } from "./fixtures";

const wcagTags = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
];

const summarizeViolations = (
  results: Awaited<ReturnType<AxeBuilder["analyze"]>>,
) => results.violations.map(
  violation => ({
    help: violation.help,
    id: violation.id,
    impact: violation.impact,
    nodes: violation.nodes.map(node => node.target),
  }),
);

const waitForAnimations = async (page: Page): Promise<void> => {
  await page.evaluate(async () => {
    const finished = Promise.all(
      document.getAnimations()
        .map(async (animation) => {
          try {
            await animation.finished;
          }
          catch { /* Replaced animations reject. */ }
        }),
    );
    const timeout = new Promise((resolve) => {
      setTimeout(resolve, 2000);
    });

    await Promise.race([
      finished,
      timeout,
    ]);
  });
};

const expectNoA11yViolations = async (
  page: Page,
  label = "page",
): Promise<void> => {
  await waitForAnimations(page);

  const results = await new AxeBuilder({ page })
    .withTags(wcagTags)
    .analyze();
  const violations = summarizeViolations(results);

  expect(
    violations,
    `${label}\n${JSON.stringify(
      violations,
      undefined,
      2,
    )}`,
  )
    .toEqual([]);
};

export { expectNoA11yViolations, wcagTags };
