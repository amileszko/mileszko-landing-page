import { expect, test } from "./fixtures";
import { mockAdminInbox } from "./helpers/adminApiMock";
import { API_ORIGIN } from "./helpers/apiOrigin";

test.beforeEach(
  async ({ apiRequest }) => {
    await apiRequest.post(`${API_ORIGIN}/__test__/reset`);
  },
);

test(
  "stacks the message list above the detail on a narrow screen",
  async ({ adminInbox, page }) => {
    await mockAdminInbox(page);
    await adminInbox.goto();
    await adminInbox.openMessage(/First race message/);
    await expect(adminInbox.body)
      .toHaveText("First body");

    const listBox = await adminInbox.listRegion.boundingBox();
    const detailBox = await adminInbox.detailRegion.boundingBox();

    if (!listBox || !detailBox) {
      throw new Error("Expected both inbox panels to have a layout box.");
    }

    expect(listBox.y + listBox.height)
      .toBeLessThanOrEqual(detailBox.y);

    const fitsHorizontally = await page.evaluate(() =>
      document.documentElement.scrollWidth <= globalThis.innerWidth);

    expect(fitsHorizontally)
      .toBe(true);
    await expect(adminInbox.listStatus)
      .toHaveAttribute("role", "status");
    await expect(adminInbox.listStatus)
      .toHaveAttribute("aria-live", "polite");
    await expect(adminInbox.detailStatus)
      .toHaveAttribute("role", "status");
    await expect(adminInbox.detailStatus)
      .toHaveAttribute("aria-live", "polite");
  },
);
