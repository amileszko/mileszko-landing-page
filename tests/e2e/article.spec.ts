import { dismissConsent, expect, test } from "./fixtures";

test(
  "guide content loads during client-side navigation",
  async ({ page }) => {
    await page.goto(
      "/przewodniki",
      { waitUntil: "load" },
    );
    await dismissConsent(page);

    await page.locator('a[href*="/przewodniki/ile-kosztuje"]')
      .first()
      .click();

    await expect(page)
      .toHaveURL(/ile-kosztuje-aplikacja-webowa-i-mvp/);
    await expect(page.locator("article")
      .first())
      .toContainText("Co naprawdę wpływa na cenę aplikacji webowej");
  },
);

test(
  "shows the table scroll hint at the 1024px prose breakpoint",
  async ({ page }) => {
    await page.setViewportSize({
      height: 900,
      width: 1024,
    });
    await page.goto(
      "/przewodniki/ile-kosztuje-aplikacja-webowa-i-mvp",
      { waitUntil: "load" },
    );

    const accept = page.getByRole("button", { name: "Zaakceptuj wszystkie" });

    let isConsentVisible;

    try {
      isConsentVisible = await accept.isVisible();
    }
    catch {
      isConsentVisible = false;
    }

    if (isConsentVisible) {
      await accept.click();
    }

    const hint = page.getByText("Przesuń tabelę w poziomie, aby zobaczyć wszystkie kolumny.")
      .filter({ visible: true })
      .first();

    await hint.scrollIntoViewIfNeeded();
    await expect(hint)
      .toBeVisible();
  },
);
