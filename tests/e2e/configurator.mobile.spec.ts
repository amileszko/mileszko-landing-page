import { AxeBuilder } from "@axe-core/playwright";
import { type Page } from "@playwright/test";

import { dismissConsent, expect, test } from "./fixtures";

const wcagTags = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
];

const configuratorUrl =
  "/wycena?t=ai&p=rag_kb&s=eu_dpa&z=scale_s";

const openReceiptDrawer = async (page: Page) => {
  await page.getByRole("button", { name: /Sprawdź i wyślij/ })
    .click();

  return page.getByRole("dialog");
};

test(
  "shows the sticky receipt bar and opens the summary drawer",
  async ({ page }) => {
    await page.goto(configuratorUrl);
    await dismissConsent(page);

    await expect(page.getByRole("button", { name: /Sprawdź i wyślij/ }))
      .toBeVisible();

    const drawer = await openReceiptDrawer(page);

    await expect(drawer)
      .toBeVisible();
    await expect(drawer.getByText("21 000–26 000 zł netto"))
      .toBeVisible();

    await drawer.getByRole(
      "button",
      { name: "Zamknij" },
    )
      .click();
    await expect(drawer)
      .toBeHidden();
  },
);

test(
  "keeps the footer cookie settings reachable above the receipt bar",
  async ({ page }) => {
    await page.goto("/wycena");
    await dismissConsent(page);

    await page.evaluate(() => {
      globalThis.scrollTo(0, document.body.scrollHeight);
    });

    const footer = page.locator("footer");
    const cookieSettings = footer.getByRole(
      "button",
      { name: "Ustawienia plików cookies" },
    );

    await expect(page.getByRole("button", { name: /Sprawdź i wyślij/ }))
      .toBeHidden();
    await expect(cookieSettings)
      .toBeVisible();

    await cookieSettings.click();
    await expect(page.getByRole("dialog"))
      .toBeVisible();
  },
);

test(
  "has no WCAG 2.2 AA violations in the mobile receipt drawer",
  async ({ page }) => {
    await page.goto(configuratorUrl);
    await dismissConsent(page);
    await page.evaluate(async () => {
      await Promise.all(
        document.getAnimations()
          .map(animation => animation.finished),
      );
    });

    await openReceiptDrawer(page);
    await page.evaluate(async () => {
      await Promise.all(
        document.getAnimations()
          .map(animation => animation.finished),
      );
    });

    const results = await new AxeBuilder({ page })
      .withTags(wcagTags)
      .analyze();

    expect(results.violations)
      .toEqual([]);
  },
);

test(
  "opens referral source dropdown above the mobile drawer, handles Escape, and selects an option",
  async ({ page }) => {
    await page.goto(configuratorUrl);
    await dismissConsent(page);

    const drawer = await openReceiptDrawer(page);
    const referralSource = drawer.getByRole(
      "combobox",
      { name: "Skąd o mnie wiesz? (opcjonalnie)" },
    );

    await referralSource.scrollIntoViewIfNeeded();
    await referralSource.click();

    const listbox = page.getByRole("listbox");

    await expect(listbox)
      .toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(wcagTags)
      .analyze();

    expect(results.violations)
      .toEqual([]);

    await page.keyboard.press("Escape");
    await expect(listbox)
      .toBeHidden();
    await expect(drawer)
      .toBeVisible();

    await referralSource.click();
    await page.getByRole(
      "option",
      { name: "Grupa lub społeczność (Facebook / Discord / Reddit)" },
    )
      .click();

    await expect(referralSource)
      .toContainText("Grupa lub społeczność");
    await expect(drawer)
      .toBeVisible();
  },
);
