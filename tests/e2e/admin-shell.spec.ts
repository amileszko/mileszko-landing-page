import { expect, test } from "./fixtures";
import { ADMIN_ORIGIN } from "./pages/adminInboxPage";

test(
  "loads the admin shell",
  async ({ apiRequest, page }) => {
    await page.goto(`${ADMIN_ORIGIN}/`);

    await expect(page)
      .toHaveTitle("Skrzynka kontaktowa | admin.mileszko.pl");
    await expect(page.locator("meta[name=robots]"))
      .toHaveAttribute(
        "content",
        "noindex, nofollow",
      );

    const robots = await apiRequest.get(`${ADMIN_ORIGIN}/robots.txt`);

    expect(robots.status())
      .toBe(200);
    expect(await robots.text())
      .toContain("Disallow: /");
  },
);

test(
  "renders the admin error page for an unknown path",
  async ({ page }) => {
    const response = await page.goto(`${ADMIN_ORIGIN}/does-not-exist`);

    expect(response?.status())
      .toBe(200);
    await expect(page)
      .toHaveTitle("Skrzynka kontaktowa | admin.mileszko.pl");
    await expect(page.getByText("Nie znaleziono strony."))
      .toBeVisible();
  },
);
