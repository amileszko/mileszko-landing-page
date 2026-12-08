import { expect, type Page, test } from "@playwright/test";

const acceptCookies = async (page: Page) => {
  await page.goto("/", { waitUntil: "load" });

  const accept = page.getByRole("button", { name: "Zaakceptuj wszystkie" });

  try {
    await accept.waitFor({
      state: "visible",
      timeout: 3000,
    });
    await accept.click();
    await page.waitForTimeout(200);
  }
  catch { /* Consent was already recorded in this browser context. */ }
};

const serviceRoutes = [
  "/oferta",
  "/uslugi/budowa-aplikacji-mvp",
  "/uslugi/wdrozenia-ai-dla-firm",
  "/uslugi/dokonczenie-i-naprawa-aplikacji",
  "/uslugi/audyt-aplikacji-i-kosztow",
  "/uslugi/doradztwo-technologiczne",
];

test(
  "highlights Usługi on the offer and every service page",
  async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 1440) < 1024, "desktop-only check");

    await acceptCookies(page);

    for (const route of serviceRoutes) {
      await page.goto(
        route,
        { waitUntil: "load" },
      );

      await expect(page.getByRole("button", { name: "Usługi" }))
        .toHaveAttribute("aria-current", "page");
    }

    await page.goto(
      "/",
      { waitUntil: "load" },
    );
    await expect(page.getByRole("button", { name: "Usługi" }))
      .not.toHaveAttribute("aria-current", "page");
  },
);

test(
  "marks the current service inside the services dropdown",
  async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 1440) < 1024, "desktop-only check");

    await acceptCookies(page);
    await page.goto(
      "/uslugi/audyt-aplikacji-i-kosztow",
      { waitUntil: "load" },
    );
    await page.getByRole("button", { name: "Usługi" })
      .click();

    const currentService = page.locator("#desktop-services-menu")
      .getByRole("link", {
        name: /Audyt kodu, bezpieczeństwa i kosztów utrzymania/,
      });

    await expect(currentService)
      .toHaveAttribute("aria-current", "page");
    await expect(currentService)
      .toHaveClass(/bg-brand-soft/);
  },
);

test(
  "uses an accessible icon-only menu trigger on mobile",
  async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 1440) >= 1024, "mobile-only check");

    await acceptCookies(page);

    const open = page.getByRole("button", { name: "Otwórz menu nawigacji" });

    await expect(open)
      .toBeVisible();
    await expect(open)
      .toHaveAttribute("aria-expanded", "false");

    const closedBox = await open.boundingBox();

    await open.click();

    const close = page.getByRole("button", { name: "Zamknij menu nawigacji" });
    const openBox = await close.boundingBox();

    expect(Math.abs((openBox?.x ?? 0) - (closedBox?.x ?? 0)))
      .toBeLessThan(1);
    await expect(close)
      .toHaveAttribute("aria-expanded", "true");
    await close.click();
    await expect(open)
      .toHaveAttribute("aria-expanded", "false");
  },
);
