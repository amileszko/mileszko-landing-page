import { expect, test } from "@playwright/test";

test(
  "guide content loads during client-side navigation",
  async ({ page }) => {
    await page.goto(
      "/przewodniki",
      { waitUntil: "load" },
    );
    await page.waitForTimeout(1200);

    const accept = page.getByRole(
      "button",
      { name: "Zaakceptuj wszystkie" },
    );

    let isVisible: boolean;

    try {
      isVisible = await accept.isVisible();
    }
    catch {
      isVisible = false;
    }

    if (isVisible) {
      await accept.click();
      await page.waitForTimeout(400);
    }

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
  "keeps the TL;DR first and fixes guide details on mobile",
  async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 1440) >= 1024, "mobile-only check");

    await page.goto(
      "/przewodniki/ile-kosztuje-aplikacja-webowa-i-mvp",
      { waitUntil: "load" },
    );
    await page.waitForTimeout(500);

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
      await page.waitForTimeout(300);
    }

    const tldr = page.getByText("Podsumowanie dla zarządu (w 60 sekund)")
      .filter({ visible: true })
      .first();
    const toc = page.getByText("Spis treści")
      .filter({ visible: true })
      .first();
    const firstHeading = page.getByRole(
      "heading",
      { name: /Co naprawdę wpływa na cenę aplikacji webowej/ },
    );
    const tldrBox = await tldr.boundingBox();
    const tocBox = await toc.boundingBox();
    const headingBox = await firstHeading.boundingBox();

    expect(tldrBox?.y)
      .toBeLessThan(tocBox?.y ?? Infinity);
    expect(tocBox?.y)
      .toBeLessThan(headingBox?.y ?? Infinity);
    await expect(page.getByText("Czas czytania: 10 min"))
      .toBeVisible();
    await expect(page.getByText(/Wróć do wszystkich przewodników/)
      .filter({ visible: true })
      .first())
      .toBeVisible();
    await expect(page.locator("time")
      .first())
      .toBeVisible();
    await expect(page.getByRole("link", { name: /O mnie i moim doświadczeniu/ })
      .first())
      .toBeVisible();
    await expect(page.getByText("Przeczytaj też powiązane przewodniki decyzyjne"))
      .toBeVisible();

    const avatar = page.locator('img[src="/avatar.webp"]');

    await expect(avatar)
      .toBeVisible();
    const avatarBox = await avatar.boundingBox();

    expect(avatarBox?.width)
      .toBe(96);
    expect(avatarBox?.height)
      .toBe(96);
  },
);

test(
  "shows the table scroll hint at the 1024px prose breakpoint",
  async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 1440) < 1024, "desktop-only check");

    await page.setViewportSize({
      height: 900,
      width: 1024,
    });
    await page.goto(
      "/przewodniki/ile-kosztuje-aplikacja-webowa-i-mvp",
      { waitUntil: "load" },
    );
    await page.waitForTimeout(700);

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
      await page.waitForTimeout(300);
    }

    const hint = page.getByText("Przesuń tabelę w poziomie, aby zobaczyć wszystkie kolumny.")
      .filter({ visible: true })
      .first();

    await hint.scrollIntoViewIfNeeded();
    await expect(hint)
      .toBeVisible();
  },
);
