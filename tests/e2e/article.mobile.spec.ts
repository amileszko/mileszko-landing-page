import { dismissConsent, expect, test } from "./fixtures";

test(
  "keeps the TL;DR first and fixes guide details on mobile",
  async ({ page }) => {
    await page.goto(
      "/przewodniki/ile-kosztuje-aplikacja-webowa-i-mvp",
      { waitUntil: "load" },
    );

    await dismissConsent(page);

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
