import { expect, test } from "@playwright/test";

test(
  "contact form submits through the generated API client",
  async ({ page }) => {
    await page.route(
      "**/contact/messages",
      route => route.fulfill({
        body: JSON.stringify({ messageDelivered: true }),
        contentType: "application/json",
        status: 200,
      }),
    );

    await page.goto(
      "/kontakt",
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

    await page.getByLabel("Twój adres e-mail")
      .fill("test@example.com");
    await page.getByLabel("Temat zgłoszenia")
      .fill("Testowy temat");
    await page.getByLabel("Opis problemu lub celu")
      .fill("Testowy opis problemu.");
    await page.getByRole(
      "combobox",
      { name: "Wybierz model współpracy" },
    )
      .click();
    await page.getByRole(
      "option",
      { name: "Budowa aplikacji webowej, SaaS, portalu klienta lub MVP" },
    )
      .click();
    await page.getByRole(
      "button",
      { name: /Wyślij/ },
    )
      .click();

    await expect(page.getByText("Dziękuję za zgłoszenie. Odpowiem osobiście w 1 dzień roboczy"))
      .toBeVisible();

    await expect(page.getByLabel("Twój adres e-mail"))
      .toHaveValue("");
    await expect(page.getByLabel("Temat zgłoszenia"))
      .toHaveValue("");
    await expect(page.getByLabel("Opis problemu lub celu"))
      .toHaveValue("");

    const hasLeadEvent = await page.evaluate(() => {
      const dataLayer = (globalThis as typeof globalThis & {
        dataLayer?: { event?: string }[]
      }).dataLayer;

      return dataLayer?.some(entry => entry.event === "generate_lead") ?? false;
    });

    expect(hasLeadEvent)
      .toBe(true);
  },
);
