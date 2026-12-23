import { type Page } from "@playwright/test";

import { expectNoA11yViolations } from "./a11y";
import { dismissConsent, expect, test } from "./fixtures";

const acceptCookies = async (page: Page) => {
  await page.goto("/", { waitUntil: "load" });
  await dismissConsent(page);
};

test(
  "styles active mobile navigation with the brand spine",
  async ({ page }) => {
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

test(
  "mobile navigation drawer opens accessibly, navigates and closes on Escape",
  async ({ page }) => {
    await acceptCookies(page);

    const open = page.getByRole("button", { name: "Otwórz menu nawigacji" });
    const close = page.getByRole("button", { name: "Zamknij menu nawigacji" });

    await open.click();
    await expect(close)
      .toBeVisible();
    await expect(page.getByRole(
      "link",
      { name: "Wszystkie usługi i cennik" },
    ))
      .toBeVisible();
    await expectNoA11yViolations(page, "mobile navigation drawer");

    await page.keyboard.press("Escape");
    await expect(open)
      .toBeVisible();

    await open.click();
    await page.getByRole(
      "link",
      { name: "Realizacje" },
    )
      .filter({ visible: true })
      .first()
      .click();
    await expect(page)
      .toHaveURL(/\/projekty/);
    await expect(open)
      .toBeVisible();
  },
);

test(
  "omits trailing border after Kontakt, closes on header quote click, and layers over the configurator receipt bar",
  async ({ page }) => {
    await acceptCookies(page);

    const open = page.getByRole("button", { name: "Otwórz menu nawigacji" });
    const close = page.getByRole("button", { name: "Zamknij menu nawigacji" });

    await open.click();
    await expect(close)
      .toBeVisible();

    const contactRow = page.locator("header")
      .getByRole("listitem")
      .filter({
        has: page.getByRole("link", { exact: true, name: "Kontakt" }),
      });
    const contactBorderBottom = await contactRow.evaluate(
      element => globalThis.getComputedStyle(element).borderBottomWidth,
    );

    expect(contactBorderBottom)
      .toBe("0px");

    await page.locator("header")
      .getByRole("link", { exact: true, name: "Wycena" })
      .click();
    await expect(page)
      .toHaveURL(/\/wycena/);
    await expect(open)
      .toBeVisible();
    await expect(open)
      .toHaveAttribute("aria-expanded", "false");

    const receiptButton = page.getByRole("button", { name: /Sprawdź i wyślij/ });

    await expect(receiptButton)
      .toBeVisible();

    await open.click();
    await expect(close)
      .toBeVisible();

    const drawerCta = page.locator("header")
      .getByRole("link", { name: /Umów rozmowę/ });

    await expect(drawerCta)
      .toBeVisible();

    await expect.poll(
      async () => drawerCta.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        const topElement = document.elementFromPoint(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2,
        );

        return element.contains(topElement);
      }),
    )
      .toBe(true);
  },
);
