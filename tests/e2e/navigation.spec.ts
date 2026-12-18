import { type Page } from "@playwright/test";

import { expect, test } from "./fixtures";

const acceptCookies = async (page: Page) => {
  await page.goto("/", { waitUntil: "load" });

  const accept = page.getByRole("button", { name: "Zaakceptuj wszystkie" });

  try {
    await accept.waitFor({
      state: "visible",
      timeout: 3000,
    });
    await accept.click();
  }
  catch { /* Consent was already recorded in this browser context. */ }
};

const serviceRoutes = [
  "/oferta",
  "/uslugi/budowa-aplikacji-mvp",
  "/uslugi/vibecoding-i-naprawa-aplikacji",
  "/uslugi/wdrozenia-ai-dla-firm",
  "/uslugi/audyt-aplikacji-i-kosztow",
  "/uslugi/doradztwo-technologiczne",
];

test(
  "highlights Usługi on the offer and every service page",
  async ({ page }) => {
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
    await acceptCookies(page);
    await page.goto(
      "/uslugi/audyt-aplikacji-i-kosztow",
      { waitUntil: "load" },
    );
    await page.getByRole("button", { name: "Usługi" })
      .click();

    const currentService = page.getByRole("region", { name: "Usługi" })
      .getByRole("link", {
        name: /Niezależny audyt kodu, bezpieczeństwa i kosztów infrastruktury/,
      });

    await expect(currentService)
      .toHaveAttribute("aria-current", "page");
    await expect(currentService)
      .toHaveClass(/bg-brand-soft/);

    const dropdownHrefs = await page.getByRole("region", { name: "Usługi" })
      .getByRole("link")
      .evaluateAll(links => links.map(link => link.getAttribute("href")));

    expect(dropdownHrefs.slice(0, 6))
      .toEqual([
        "/oferta",
        "/uslugi/budowa-aplikacji-mvp",
        "/uslugi/vibecoding-i-naprawa-aplikacji",
        "/uslugi/wdrozenia-ai-dla-firm",
        "/uslugi/audyt-aplikacji-i-kosztow",
        "/uslugi/doradztwo-technologiczne",
      ]);
  },
);

test(
  "styles active navigation with the ledger chip on desktop",
  async ({ page }) => {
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

    const currentService = page.getByRole("region", { name: "Usługi" })
      .getByRole("link", {
        name: /Niezależny audyt kodu, bezpieczeństwa i kosztów infrastruktury/,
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
