import { expect, test } from "@playwright/test";

import { publicRoutes, routeSlug } from "../e2e/routes";

test(
  "all public routes match the visual baseline",
  async ({ page }) => {
    await page.route(
      "**://www.googletagmanager.com/**",
      route => route.abort(),
    );
    await page.route(
      "**://www.google-analytics.com/**",
      route => route.abort(),
    );
    await page.route(
      "**://region1.google-analytics.com/**",
      route => route.abort(),
    );

    let consentHandled = false;

    for (const route of publicRoutes()) {
      const response = await page.goto(
        route,
        { waitUntil: "load" },
      );

      expect(response?.status())
        .toBe(200);
      await page.evaluate(() => document.fonts.ready);

      if (!consentHandled) {
        const accept = page.getByRole(
          "button",
          { name: "Zaakceptuj wszystkie" },
        );

        try {
          await accept.waitFor({
            state: "visible",
            timeout: 5000,
          });
          await accept.click();
          await expect(accept)
            .toBeHidden();
        }
        catch { /* consent was already handled or the banner is absent */ }

        consentHandled = true;
      }

      if (route === "/projekty") {
        await page.evaluate(async () => {
          const step = Math.max(400, window.innerHeight * 0.8);

          for (let y = 0; y < document.body.scrollHeight; y += step) {
            window.scrollTo(0, y);
            await new Promise((resolve) => {
              setTimeout(resolve, 60);
            });
          }

          window.scrollTo(0, 0);
        });
        await page.waitForFunction(() => [...document.images]
          .every(image => image.complete));
      }

      await page.waitForFunction(() => [...document.images]
        .every(image => image.complete));
      await page.evaluate(() => document.fonts.ready);

      await expect(page)
        .toHaveScreenshot(
          `${routeSlug(route)}.png`,
          {
            animations: "disabled",
            fullPage: true,
          },
        );
    }
  },
);
