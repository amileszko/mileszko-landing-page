import { AxeBuilder } from "@axe-core/playwright";
import { expect, type Locator, type Page, test } from "@playwright/test";

const wcagTags = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
];

const configuratorUrl =
  "/wycena?t=ai&d=files_base&p=rag_kb&s=eu_dpa&z=team_s";

const blockTracking = async (page: Page) => {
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
};

const acceptCookies = async (page: Page) => {
  const accept = page.getByRole("button", { name: "Zaakceptuj wszystkie" });

  await accept.waitFor({ state: "visible" });
  await accept.click();
  await page.waitForTimeout(300);
};

const nativeClick = async (locator: Locator) => {
  await locator.evaluate((element: HTMLElement) => {
    element.click();
  });
  await locator.page()
    .waitForTimeout(100);
};

const isMobileViewport = (page: Page) =>
  (page.viewportSize()?.width ?? 1440) < 1024;

const expectVisibleText = async (page: Page, text: string) => {
  await expect(page.getByText(text)
    .filter({ visible: true })
    .first())
    .toBeVisible();
};

const openReceipt = async (page: Page): Promise<Locator> => {
  if (isMobileViewport(page)) {
    await page.getByRole("button", { name: /Podsumowanie/ })
      .click();
    await page.waitForTimeout(300);

    return page.getByRole("dialog");
  }

  return page.locator("aside");
};

const openSubmitForm = async (
  page: Page,
  receipt: Locator,
): Promise<Locator> => {
  if (isMobileViewport(page)) {
    return receipt;
  }

  await receipt.getByRole("button", { name: /Odbierz specyfikację/ })
    .click();
  await page.waitForTimeout(400);

  const form = page.locator("#wyslij-konfiguracje");

  await expect(form)
    .toBeInViewport();

  return form;
};

test(
  "configurates, copies a share link and submits the server-trusted configuration",
  async ({ context, page }) => {
    await blockTracking(page);
    await context.grantPermissions(
      ["clipboard-read", "clipboard-write"],
      { origin: "http://127.0.0.1:4173" },
    );

    let requestBody = "";
    await page.route(
      "**/contact/messages",
      async (route) => {
        requestBody = route.request()
          .postData() ?? "";
        await route.fulfill({
          body: JSON.stringify({ messageDelivered: true }),
          contentType: "application/json",
          status: 200,
        });
      },
    );

    await page.goto(configuratorUrl);
    await acceptCookies(page);

    await expect(page.getByRole("button", { name: /Wdrożenie AI/ }))
      .toHaveAttribute("aria-pressed", "true");
    await expectVisibleText(
      page,
      "20 000 – 28 000 zł netto",
    );

    await page.getByRole("button", { name: /Audyt i koszty/ })
      .click();
    await nativeClick(page.locator('input[value="scale_l"]'));
    await expectVisibleText(
      page,
      "8 500 – 15 000 zł netto",
    );

    let receipt = await openReceipt(page);
    await receipt.getByRole("button", { name: /Usuń: Rozbudowana platforma/ })
      .click();
    await expectVisibleText(
      page,
      "4 500 – 7 000 zł netto",
    );

    if (isMobileViewport(page)) {
      await page.keyboard.press("Escape");
    }

    await page.getByRole("button", { name: /Aplikacja i MVP/ })
      .click();
    await nativeClick(page.getByRole("radio", { name: /Stała opieka SLA/ }));
    receipt = await openReceipt(page);
    await expect(receipt.getByText("Opcjonalna opieka SLA: 1 500 – 3 000 zł / mies."))
      .toBeVisible();
    await nativeClick(receipt.getByRole("checkbox", { name: /Start od Etapu 1/ }));
    await expect(receipt.getByRole("checkbox", { name: /Start od Etapu 1/ }))
      .toBeChecked();

    await receipt.getByRole("button", { name: "Kopiuj link do wyceny" })
      .click();
    await expect(receipt.getByText("Skopiowano link"))
      .toBeVisible();

    const form = await openSubmitForm(page, receipt);

    await form.getByLabel("Twój e-mail")
      .fill("niepoprawny");
    await form.getByRole("button", { name: "Wyślij konfigurację" })
      .click();
    await expect(form.getByText("Podaj poprawny adres e-mail."))
      .toBeVisible();
    expect(requestBody)
      .toBe("");

    await form.getByLabel("Twój e-mail")
      .fill("klient@example.com");
    await form.getByLabel("Komentarz (opcjonalnie)")
      .fill("Proszę o kontakt w sprawie wdrożenia.");
    await nativeClick(form.getByLabel("Chcę omówić NDA"));
    await form.getByRole("button", { name: "Wyślij konfigurację" })
      .click();
    await expect(form.getByText("Konfiguracja została wysłana"))
      .toBeVisible();

    expect(requestBody)
      .toContain("configuration");
    expect(requestBody)
      .toContain("MVP_APP");
  },
);

test(
  "keeps the mobile footer cookie settings reachable above the receipt bar",
  async ({ page }) => {
    test.skip(!isMobileViewport(page), "mobile-only check");

    await blockTracking(page);
    await page.goto("/wycena");
    await acceptCookies(page);
    await page.waitForTimeout(300);

    await page.evaluate(() => {
      globalThis.scrollTo(0, document.body.scrollHeight);
    });
    await page.waitForTimeout(500);

    const footer = page.locator("footer");
    const cookieSettings = footer.getByRole(
      "button",
      { name: "Ustawienia plików cookies" },
    );

    await expect(page.getByRole("button", { name: /Podsumowanie/ }))
      .toBeHidden();
    await expect(cookieSettings)
      .toBeVisible();

    await cookieSettings.click();
    await expect(page.getByRole("dialog"))
      .toBeVisible();
  },
);

test(
  "shows the inline receipt and hides the sticky bar next to it",
  async ({ page }) => {
    test.skip(!isMobileViewport(page), "mobile-only check");

    await blockTracking(page);
    await page.goto("/wycena");
    await acceptCookies(page);
    await page.waitForTimeout(300);

    const inlineReceipt = page.locator("aside");

    await inlineReceipt.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);

    await expect(inlineReceipt)
      .toBeVisible();
    await expect(
      page.locator("#wyslij-konfiguracje")
        .getByRole("button", { name: "Wyślij konfigurację" }),
    )
      .toBeVisible();
    await expect(page.getByRole("button", { name: /Podsumowanie/ }))
      .toBeHidden();
  },
);

test(
  "has no WCAG 2.2 AA violations with the receipt accessible",
  async ({ page }) => {
    await blockTracking(page);
    await page.goto("/wycena");
    await acceptCookies(page);
    await page.waitForTimeout(300);

    const desktopResults = await new AxeBuilder({ page })
      .withTags(wcagTags)
      .analyze();

    expect(desktopResults.violations)
      .toEqual([]);

    if (isMobileViewport(page)) {
      await page.getByRole("button", { name: /Podsumowanie/ })
        .click();
      await page.waitForTimeout(400);

      const drawerResults = await new AxeBuilder({ page })
        .withTags(wcagTags)
        .analyze();

      expect(drawerResults.violations)
        .toEqual([]);
    }
  },
);

test(
  "switches across all five configurator tracks",
  async ({ page }) => {
    await blockTracking(page);
    await page.goto("/wycena");
    await acceptCookies(page);

    const tracks = [
      { field: "Dodatkowe funkcje i integracje", name: /Aplikacja i MVP/ },
      { field: "Źródła danych i interfejs", name: /Wdrożenie AI/ },
      { field: "Blokady przed wdrożeniem produkcyjnym", name: /Ratunek po AI/ },
      { field: "Główny cel audytu", name: /Audyt i koszty/ },
      { field: "Główne wyzwania", name: /Doradztwo/ },
    ];

    for (const track of tracks) {
      const button = page.getByRole("button", { name: track.name });

      await button.click();
      await expect(button)
        .toHaveAttribute("aria-pressed", "true");
      await expectVisibleText(
        page,
        track.field,
      );
    }
  },
);

test(
  "restores a deep-linked AI configuration after reload",
  async ({ page }) => {
    await blockTracking(page);
    await page.goto(configuratorUrl);
    await acceptCookies(page);

    const aiButton = page.getByRole("button", { name: /Wdrożenie AI/ });

    await expect(aiButton)
      .toHaveAttribute("aria-pressed", "true");
    await expectVisibleText(
      page,
      "Źródła danych i interfejs",
    );

    await page.reload({ waitUntil: "load" });
    await page.waitForTimeout(500);

    await expect(aiButton)
      .toHaveAttribute("aria-pressed", "true");
    await expectVisibleText(
      page,
      "Źródła danych i interfejs",
    );
  },
);

test(
  "toggles an add-on and Safe-Start in the receipt",
  async ({ page }) => {
    await blockTracking(page);
    await page.goto("/wycena");
    await acceptCookies(page);

    const addon = page.getByRole(
      "checkbox",
      { name: /Płatności online/ },
    );

    await nativeClick(addon);
    await expect(addon)
      .toBeChecked();

    const receipt = await openReceipt(page);
    const safeStart = receipt.getByRole(
      "checkbox",
      { name: /Start od Etapu 1/ },
    );

    await expect(receipt.getByText(/Płatności online/)
      .first())
      .toBeVisible();
    await nativeClick(safeStart);
    await expect(safeStart)
      .toBeChecked();
  },
);

test(
  "submits a one-field configurator request",
  async ({ page }) => {
    await blockTracking(page);

    let requestBody = "";
    await page.route(
      "**/contact/messages",
      async (route) => {
        requestBody = route.request()
          .postData() ?? "";
        await route.fulfill({
          body: JSON.stringify({ messageDelivered: true }),
          contentType: "application/json",
          status: 200,
        });
      },
    );

    await page.goto(configuratorUrl);
    await acceptCookies(page);

    const receipt = await openReceipt(page);
    const form = await openSubmitForm(page, receipt);

    await form.getByLabel("Twój e-mail")
      .fill("klient@example.com");
    await form.getByRole("button", { name: "Wyślij konfigurację" })
      .click();

    await expect(form.getByText("Konfiguracja została wysłana"))
      .toBeVisible();
    expect(requestBody)
      .toContain("configuration");
    expect(requestBody)
      .toContain("klient@example.com");
  },
);

test(
  "keeps the desktop summary sticky and fully visible above the submission step",
  async ({ page }) => {
    test.skip(
      (page.viewportSize()?.width ?? 1440) < 1024,
      "desktop-only check",
    );
    await blockTracking(page);
    await page.goto(configuratorUrl);
    await acceptCookies(page);

    const aside = page.locator("aside");

    await expect(aside)
      .toBeVisible();

    const base = await aside.evaluate(element => ({
      maxHeight: globalThis.getComputedStyle(element).maxHeight,
      overflowY: globalThis.getComputedStyle(element).overflowY,
      position: globalThis.getComputedStyle(element).position,
      top: globalThis.getComputedStyle(element).top,
    }));

    expect(base.position)
      .toBe("sticky");
    expect(base.top)
      .toBe("96px");
    expect(base.overflowY)
      .toBe("visible");
    expect(base.maxHeight)
      .toBe("none");

    await nativeClick(page.getByRole(
      "checkbox",
      { name: /Indywidualny panel WWW/ },
    ));

    await page.evaluate(() => {
      globalThis.scrollTo(0, 500);
    });
    await page.waitForTimeout(300);

    const box = await aside.boundingBox();
    const viewportHeight = page.viewportSize()?.height ?? 900;

    expect(box?.y ?? 0)
      .toBeGreaterThanOrEqual(95);
    expect((box?.y ?? 0) + (box?.height ?? 0))
      .toBeLessThanOrEqual(viewportHeight);

    const form = await openSubmitForm(page, aside);
    const email = form.getByLabel("Twój e-mail");

    await expect(email)
      .toBeFocused();

    const metrics = await aside.evaluate(element => ({
      clientHeight: element.clientHeight,
      scrollHeight: element.scrollHeight,
    }));

    expect(metrics.scrollHeight)
      .toBeLessThanOrEqual(metrics.clientHeight + 1);
  },
);

test(
  "collapses a full MVP selection to two preview rows and keeps the summary in view",
  async ({ page }) => {
    test.skip(
      (page.viewportSize()?.width ?? 1440) < 1024,
      "desktop-only check",
    );
    await blockTracking(page);
    await page.goto("/wycena?t=mvp");
    await acceptCookies(page);

    await nativeClick(page.getByRole(
      "radio",
      { name: /Izolowany serwer/ },
    ));
    for (const name of [
      /Płatności online/,
      /Moduł AI \(głos/,
      /Integracja z systemami firmy/,
      /Wersja wielojęzyczna/,
      /Powiadomienia SMS/,
    ]) {
      await nativeClick(page.getByRole("checkbox", { name }));
    }
    await page.waitForTimeout(300);

    const aside = page.locator("aside");
    const lineItems = aside.locator("ul")
      .first()
      .locator("li");
    const toggle = aside.getByRole("button", {
      name: /Pokaż \d+ pozostałych pozycji|Zwiń listę pozycji/,
    });

    await expect(toggle)
      .toHaveAttribute("aria-expanded", "false");
    await expect(toggle)
      .toContainText("Pokaż 6 pozostałych pozycji");
    await expect(lineItems)
      .toHaveCount(2);
    await expect(aside.getByText(/Powiadomienia SMS/))
      .toBeVisible();
    await expect(aside.getByText(/Orientacyjna inwestycja/i))
      .toBeVisible();
    const previewLabels = await lineItems.allTextContents();

    await expect(aside.getByRole("button", { name: /Odbierz specyfikację/ }))
      .toBeVisible();

    await page.evaluate(() => {
      globalThis.scrollTo(0, 500);
    });
    await page.waitForTimeout(300);

    const collapsedBox = await aside.boundingBox();
    const viewportHeight = page.viewportSize()?.height ?? 900;

    expect(collapsedBox?.y ?? 0)
      .toBeGreaterThanOrEqual(95);
    expect((collapsedBox?.y ?? 0) + (collapsedBox?.height ?? 0))
      .toBeLessThanOrEqual(viewportHeight);

    await toggle.click();

    await expect(toggle)
      .toHaveAttribute("aria-expanded", "true");
    await expect(aside.getByRole("button", { name: "Zwiń listę pozycji" }))
      .toBeVisible();
    await expect(lineItems)
      .toHaveCount(8);
    await expect(lineItems.nth(0))
      .toContainText(previewLabels[0] ?? "");
    await expect(lineItems.nth(1))
      .toContainText(previewLabels[1] ?? "");

    await aside.getByRole("button", { name: "Zwiń listę pozycji" })
      .click();

    await expect(lineItems)
      .toHaveCount(2);
    await expect(toggle)
      .toHaveAttribute("aria-expanded", "false");
  },
);
