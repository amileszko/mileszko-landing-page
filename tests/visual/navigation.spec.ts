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
  "styles active navigation with the ledger chip on desktop",
  async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 1440) < 1024, "desktop-only check");

    await acceptCookies(page);

    const routes = [
      { label: "Usługi", role: "button", route: "/oferta" },
      {
        label: "Usługi",
        role: "button",
        route: "/uslugi/audyt-aplikacji-i-kosztow",
      },
      { label: "Realizacje", role: "link", route: "/projekty" },
      {
        label: "Przewodniki",
        role: "link",
        route: "/przewodniki/ile-kosztuje-aplikacja-webowa-i-mvp",
      },
    ] as const;

    for (const { label, role, route } of routes) {
      await page.goto(route, { waitUntil: "load" });

      const item = role === "button" ?
        page.getByRole("button", { exact: true, name: label }) :
        page.locator("header")
          .getByRole("link", { exact: true, name: label });

      await expect(item)
        .toHaveAttribute("aria-current", "page");

      const box = await item.boundingBox();
      const style = await item.evaluate(element => ({
        backgroundColor: globalThis.getComputedStyle(element).backgroundColor,
        borderTopWidth: globalThis.getComputedStyle(element).borderTopWidth,
        textDecorationLine:
          globalThis.getComputedStyle(element).textDecorationLine,
      }));

      expect(box?.height ?? 0)
        .toBeGreaterThanOrEqual(28);
      expect(box?.height ?? 0)
        .toBeLessThanOrEqual(42);
      expect(style.borderTopWidth)
        .toBe("1px");
      expect(style.backgroundColor)
        .not.toBe("rgba(0, 0, 0, 0)");
      expect(style.textDecorationLine)
        .toBe("none");
    }

    await page.goto("/uslugi/audyt-aplikacji-i-kosztow", {
      waitUntil: "load",
    });
    await page.getByRole("button", { name: "Usługi" })
      .click();

    const currentService = page.locator("#desktop-services-menu")
      .getByRole("link", {
        name: /Audyt kodu, bezpieczeństwa i kosztów utrzymania/,
      });
    const serviceStyle = await currentService.evaluate(element => ({
      borderLeftWidth: globalThis.getComputedStyle(element).borderLeftWidth,
      textDecorationLine:
        globalThis.getComputedStyle(element).textDecorationLine,
    }));

    await expect(currentService)
      .toHaveAttribute("aria-current", "page");
    expect(serviceStyle.borderLeftWidth)
      .toBe("2px");
    expect(serviceStyle.textDecorationLine)
      .toBe("none");
  },
);

test(
  "styles active mobile navigation with the brand spine",
  async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 1440) >= 1024, "mobile-only check");

    await acceptCookies(page);
    await page.goto("/oferta", { waitUntil: "load" });
    await page.getByRole("button", { name: "Otwórz menu nawigacji" })
      .click();

    const servicesChip = page.locator("header")
      .getByRole("link", { exact: true, name: "Usługi" });
    const servicesStyle = await servicesChip.evaluate(element => ({
      backgroundColor: globalThis.getComputedStyle(element).backgroundColor,
      borderTopWidth: globalThis.getComputedStyle(element).borderTopWidth,
      textDecorationLine:
        globalThis.getComputedStyle(element).textDecorationLine,
    }));

    await expect(servicesChip)
      .toHaveAttribute("aria-current", "page");
    expect(servicesStyle.borderTopWidth)
      .toBe("1px");
    expect(servicesStyle.backgroundColor)
      .not.toBe("rgba(0, 0, 0, 0)");
    expect(servicesStyle.textDecorationLine)
      .toBe("none");

    const offerLink = page.locator("header")
      .getByRole("link", {
        exact: true,
        name: "Wszystkie usługi i cennik",
      });
    const offerStyle = await offerLink.evaluate(element => ({
      borderLeftWidth: globalThis.getComputedStyle(element).borderLeftWidth,
      textDecorationLine:
        globalThis.getComputedStyle(element).textDecorationLine,
    }));

    await expect(offerLink)
      .toHaveAttribute("aria-current", "page");
    expect(offerStyle.borderLeftWidth)
      .toBe("2px");
    expect(offerStyle.textDecorationLine)
      .toBe("none");

    await page.goto("/przewodniki/ile-kosztuje-aplikacja-webowa-i-mvp", {
      waitUntil: "load",
    });
    await page.getByRole("button", { name: "Otwórz menu nawigacji" })
      .click();

    const guidesLink = page.locator("header")
      .getByRole("link", {
        exact: true,
        name: "Przewodniki",
      });
    const guidesStyle = await guidesLink.evaluate(element => ({
      backgroundColor: globalThis.getComputedStyle(element).backgroundColor,
      borderTopWidth: globalThis.getComputedStyle(element).borderTopWidth,
      textDecorationLine:
        globalThis.getComputedStyle(element).textDecorationLine,
    }));

    await expect(guidesLink)
      .toHaveAttribute("aria-current", "page");
    expect(guidesStyle.borderTopWidth)
      .toBe("1px");
    expect(guidesStyle.backgroundColor)
      .not.toBe("rgba(0, 0, 0, 0)");
    expect(guidesStyle.textDecorationLine)
      .toBe("none");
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
