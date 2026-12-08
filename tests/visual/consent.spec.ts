import { type BrowserContext, expect, type Page, test } from "@playwright/test";

const trackingPattern = new RegExp(
  [
    "googletagmanager\\.com",
    "google-analytics\\.com",
    "analytics\\.google\\.com",
    "doubleclick\\.net",
  ].join("|"),
);

const readConsentCookie = async (context: BrowserContext) => {
  const cookie = (await context.cookies())
    .find(item => item.name === "cookieConsent");

  expect(cookie)
    .toBeTruthy();

  return JSON.parse(decodeURIComponent(cookie?.value ?? "")) as {
    categories: {
      necessary: boolean
      statistics: boolean
    }
    ts: string
    v: number
  };
};

const blockTracking = async (page: Page) => {
  const requests: string[] = [];

  page.on(
    "request",
    (request) => {
      if (trackingPattern.test(request.url())) {
        requests.push(request.url());
      }
    },
  );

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

  return requests;
};

test(
  "does not track before consent and blocks policy pages from the modal",
  async ({ context, page }) => {
    const requests = await blockTracking(page);

    await page.goto("/");
    await page.waitForTimeout(500);

    await expect(page.getByRole("dialog"))
      .toBeVisible();
    await expect(page.getByRole("button", { name: "Zaakceptuj wszystkie" }))
      .toBeVisible();
    await expect(page.getByRole("button", { name: "Tylko niezbędne" }))
      .toBeVisible();
    await expect(page.getByRole("button", { name: "Dostosuj" }))
      .toBeVisible();

    expect(requests)
      .toEqual([]);
    expect((await context.cookies())
      .some(cookie => cookie.name === "_ga" || cookie.name.startsWith("_ga_")))
      .toBe(false);

    await page.goto("/polityki/polityka-prywatnosci");
    await expect(page.getByText("Polityka Prywatności obowiązuje od dnia"))
      .toBeVisible();
    await expect(page.getByRole("dialog"))
      .toHaveCount(0);
    await expect(page.locator('a[href="https://uodo.gov.pl"]'))
      .toHaveCount(1);
  },
);

test(
  "necessary-only stores a versioned record and loads no tracking",
  async ({ context, page }) => {
    const requests = await blockTracking(page);

    await page.goto("/");
    await page.getByRole("button", { name: "Tylko niezbędne" })
      .click();
    await page.waitForTimeout(500);

    const record = await readConsentCookie(context);
    const cookie = (await context.cookies())
      .find(item => item.name === "cookieConsent");

    expect(record.categories)
      .toEqual({
        necessary: true,
        statistics: false,
      });
    expect(record.v)
      .toBe(1);
    expect(cookie)
      .toMatchObject({
        httpOnly: false,
        path: "/",
        sameSite: "Lax",
        secure: true,
      });
    expect(requests)
      .toEqual([]);
    expect((await context.cookies())
      .some(item => item.name === "_ga" || item.name.startsWith("_ga_")))
      .toBe(false);
  },
);

test(
  "accept-all loads GTM with analytics consent and creates the expected record",
  async ({ context, page }) => {
    const requests = await blockTracking(page);

    await page.goto("/");
    await page.getByRole("button", { name: "Zaakceptuj wszystkie" })
      .click();
    await page.waitForTimeout(800);

    const record = await readConsentCookie(context);

    expect(record.categories)
      .toEqual({
        necessary: true,
        statistics: true,
      });
    expect(requests.some(url => url.includes("gtm.js")))
      .toBe(true);
    await expect(page.locator('script[src*="googletagmanager.com/gtm.js"]'))
      .toHaveCount(1);
    expect(
      await page.evaluate(() => {
        const dataLayer =
          (globalThis as { dataLayer?: unknown[] }).dataLayer ?? [];

        return dataLayer.some(
          entry => Array.isArray(entry) &&
            entry[0] === "consent" &&
            entry[1] === "update",
        );
      }),
    )
      .toBe(true);
  },
);

test(
  "withdrawal clears analytics cookies and reloads without GTM",
  async ({ context, page }) => {
    const requests = await blockTracking(page);

    await page.goto("/");
    await page.getByRole("button", { name: "Zaakceptuj wszystkie" })
      .click();
    await page.waitForTimeout(500);

    await context.addCookies([
      {
        name: "_ga",
        url: "http://127.0.0.1:4173",
        value: "test",
      },
    ]);
    requests.length = 0;

    await page.getByRole("button", { name: "Ustawienia plików cookies" })
      .click();
    const navigation = page.waitForEvent(
      "load",
      { timeout: 5000 },
    );

    await page.getByRole("button", { name: "Tylko niezbędne" })
      .click();
    await navigation;
    await page.waitForTimeout(500);

    const record = await readConsentCookie(context);

    expect(record.categories.statistics)
      .toBe(false);
    expect((await context.cookies())
      .some(cookie => cookie.name === "_ga" || cookie.name.startsWith("_ga_")))
      .toBe(false);
    expect(requests)
      .toEqual([]);
    await expect(page.locator('script[src*="googletagmanager.com/gtm.js"]'))
      .toHaveCount(0);
  },
);

test(
  "rejects legacy consent and asks again",
  async ({ context, page }) => {
    const requests = await blockTracking(page);

    await context.addCookies([
      {
        name: "cookieConsent",
        url: "http://127.0.0.1:4173",
        value: encodeURIComponent(JSON.stringify({
          acceptedCookiesCategoriesNames: [
            "Niezbędne",
            "Statystyka",
          ],
        })),
      },
    ]);

    await page.goto("/");
    await expect(page.getByRole("dialog"))
      .toBeVisible();
    expect(requests)
      .toEqual([]);
  },
);

test(
  "shows privacy and attachment notices on the contact page",
  async ({ page }) => {
    await page.goto("/kontakt");
    await page.getByRole("button", { name: "Tylko niezbędne" })
      .click();

    await expect(page.getByText("Administratorem Twoich danych osobowych"))
      .toBeVisible();
    await expect(page.getByText("Nie załączaj plików zawierających rzeczywiste bazy danych osobowych"))
      .toBeVisible();
    await expect(page.getByText("Kliknięcie przycisku otworzy zewnętrzny kalendarz rezerwacji"))
      .toBeVisible();
    await expect(page.locator("p a[href='/polityki/polityka-prywatnosci']"))
      .toHaveCount(2);
    expect(
      await page.locator("p a[href='/polityki/polityka-prywatnosci']")
        .first()
        .evaluate(element => getComputedStyle(element).display),
    )
      .toBe("inline");
  },
);

test(
  "cookie category switches expose status and toggle with the keyboard",
  async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Dostosuj" })
      .click();
    await page.getByRole("tab", { name: /Szczegóły/ })
      .click();

    const necessary = page.getByRole(
      "switch",
      { name: "Niezbędne" },
    );
    const statistics = page.getByRole(
      "switch",
      { name: "Statystyczne" },
    );

    await expect(necessary)
      .toBeDisabled();
    await expect(page.getByText("Zawsze aktywne"))
      .toBeVisible();
    await expect(statistics)
      .not.toBeChecked();
    await expect(page.getByText("Wyłączone"))
      .toBeVisible();

    await statistics.focus();
    await page.keyboard.press("Space");

    await expect(statistics)
      .toBeChecked();
    await expect(page.getByText("Włączone"))
      .toBeVisible();
  },
);
