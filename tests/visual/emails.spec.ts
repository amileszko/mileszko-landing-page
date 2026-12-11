import { expect, test } from "@playwright/test";

const emailRoutes = [
  "/emails/contact-message-delivered",
  "/emails/contact-message-delivered-configurator",
  "/emails/contact-message-notification",
];

test(
  "email templates do not load remote assets and declare Polish",
  async ({ request }) => {
    for (const route of emailRoutes) {
      const response = await request.get(route);

      expect(response.status())
        .toBe(200);

      const html = await response.text();

      expect(html)
        .not.toContain("fonts.gstatic.com");
      expect(html)
        .toContain("lang=\"pl\"");
      expect(html)
        .toContain("21/lok. 2");

      if (route.endsWith("configurator")) {
        expect(html)
          .toContain("Twoja konfiguracja dotarła");
        expect(html)
          .not.toContain("__CONFIGURATOR_LEDGER__");
      }

      if (route.endsWith("notification")) {
        expect(html)
          .toContain("https://admin.mileszko.pl/");
        expect(html)
          .not.toContain("{{ email }}");
      }
    }
  },
);

test(
  "email templates match the visual baseline",
  async ({ page }) => {
    for (const route of emailRoutes) {
      const response = await page.goto(
        route,
        { waitUntil: "load" },
      );

      expect(response?.status())
        .toBe(200);
      await page.evaluate(() => document.fonts.ready);

      await expect(page)
        .toHaveScreenshot(
          `${route.split("/")
            .pop()}.png`,
          {
            animations: "disabled",
            fullPage: true,
          },
        );
    }
  },
);
