import { type APIRequestContext, type Page } from "@playwright/test";

import { dismissConsent, expect, test } from "./fixtures";

const API_ORIGIN = "http://127.0.0.1:4175";
const ADMIN_ORIGIN = "http://127.0.0.1:4174";
const WEBSITE_ORIGIN = "http://127.0.0.1:4173";
const TOTAL_LABEL = "63 500 – 89 000 zł netto";

interface SubmissionFailure {
  alert: string
  status?: number
}

const openReceipt = (page: Page) =>
  page.locator("aside");

const openSubmitForm = async (page: Page) => {
  await openReceipt(page)
    .getByRole(
      "button",
      { name: /Odbierz specyfikację/ },
    )
    .click();

  const form = page.locator("#wyslij-konfiguracje");

  await expect(form)
    .toBeInViewport();

  return form;
};

const readOutbox = async (request: APIRequestContext) => {
  const response = await request.get(`${API_ORIGIN}/__test__/outbox`);
  const body = await response.json() as {
    emails: {
      Content?: {
        Raw?: { Data?: string }
        Simple?: {
          Body?: {
            Html?: { Data?: string }
            Text?: { Data?: string }
          }
          Subject?: { Data?: string }
        }
      }
      Destination?: { ToAddresses?: string[] }
    }[]
  };

  return body.emails;
};

const readEmailContent = (
  email: Awaited<ReturnType<typeof readOutbox>>[number],
): string => {
  const raw = email.Content?.Raw?.Data;

  if (raw) {
    return Buffer.from(raw, "base64")
      .toString("utf8");
  }

  const simple = email.Content?.Simple;

  return [
    simple?.Subject?.Data,
    simple?.Body?.Text?.Data,
    simple?.Body?.Html?.Data,
  ]
    .filter(Boolean)
    .join("\n");
};

test.beforeEach(
  async ({ apiRequest }) => {
    await apiRequest.post(`${API_ORIGIN}/__test__/reset`);
  },
);

test(
  "configurator selections persist across reload/back and reach the admin dossier",
  async ({ apiRequest, page }) => {
    await page.goto(
      "/wycena",
      { waitUntil: "load" },
    );
    await dismissConsent(page);

    await page.getByText(/^Rozbudowana platforma wielodostępna/)
      .click();
    await page.getByText(/^Płatności online, subskrypcje/)
      .first()
      .click();

    await expect.poll(
      () => new URL(page.url()).searchParams.get("t"),
    )
      .toBe("mvp");
    await expect.poll(
      () => new URL(page.url()).searchParams.get("s"),
    )
      .toBe("platform");
    await expect.poll(
      () => new URL(page.url()).searchParams.get("a"),
    )
      .toBe("payments");
    await expect(page.getByText(TOTAL_LABEL)
      .filter({ visible: true })
      .first())
      .toBeVisible();

    await page.reload({ waitUntil: "load" });

    await expect(page.locator('input[name="scale"][value="platform"]'))
      .toBeChecked();
    await expect(page.getByRole(
      "checkbox",
      { name: /Płatności online/ },
    ))
      .toBeChecked();
    await expect(page.getByText(TOTAL_LABEL)
      .filter({ visible: true })
      .first())
      .toBeVisible();

    await page.goto("/");
    await page.goBack();

    await expect(page)
      .toHaveURL(/\/wycena\?/);
    await expect(page.locator('input[name="scale"][value="platform"]'))
      .toBeChecked();

    const form = await openSubmitForm(page);

    await form.getByLabel("Twój e-mail")
      .fill("config@example.com");
    await form.getByRole(
      "button",
      { name: "Wyślij konfigurację" },
    )
      .click();

    await expect(form.getByText(/Konfiguracja została wysłana/))
      .toBeVisible();

    await expect.poll(
      async () => (await readOutbox(apiRequest)).length,
    )
      .toBe(2);

    const outbox = await readOutbox(apiRequest);
    const ledgerEmail = outbox.map(email =>
      readEmailContent(email))
      .find(raw => raw.includes(TOTAL_LABEL));

    expect(ledgerEmail)
      .toBeDefined();
    expect(ledgerEmail)
      .toContain("s=platform");

    await page.goto(ADMIN_ORIGIN);

    const inboxMessage = page.getByRole(
      "button",
      { name: /Wycena z konfiguratora/ },
    );

    await expect(inboxMessage)
      .toBeVisible();
    await inboxMessage.click();

    const dossier = page.locator("#message-configuration");

    await expect(dossier)
      .toBeVisible();
    await expect(dossier)
      .toContainText("Specyfikacja z konfiguratora");
    await expect(dossier)
      .toContainText(TOTAL_LABEL);

    const resumeLink = dossier.getByRole(
      "link",
      { name: /Otwórz konfigurację/ },
    );

    await expect(resumeLink)
      .toBeVisible();

    const resumeHref = await resumeLink.getAttribute("href");

    if (!resumeHref) {
      throw new Error("Expected a configurator resume link.");
    }

    const resumeUrl = new URL(resumeHref);

    expect(resumeUrl.origin)
      .toBe(WEBSITE_ORIGIN);
    expect(resumeUrl.pathname)
      .toBe("/wycena");
    expect(resumeUrl.searchParams.get("t"))
      .toBe("mvp");
    expect(resumeUrl.searchParams.get("s"))
      .toBe("platform");
    expect(resumeUrl.searchParams.get("a"))
      .toBe("payments");
  },
);

test(
  "configurator maps HTTP failures and offline submissions to specific alerts",
  async ({ expectedConsoleErrors, page }) => {
    expectedConsoleErrors.push(
      "net::ERR_FAILED",
      /Failed to load resource: the server responded with a status of/,
    );

    const failures: SubmissionFailure[] = [
      {
        alert: "Sprawdź poprawność danych i spróbuj ponownie.",
        status: 400,
      },
      {
        alert: "Załączniki są zbyt duże. Zmniejsz ich łączny rozmiar.",
        status: 413,
      },
      {
        alert: "Wysłano zbyt wiele zgłoszeń. Odczekaj chwilę.",
        status: 429,
      },
      {
        alert: "Wystąpił błąd po stronie serwera. Spróbuj ponownie później.",
        status: 500,
      },
      {
        alert: "Brak połączenia z internetem. Sprawdź sieć i spróbuj ponownie.",
      },
    ];

    for (const failure of failures) {
      await page.goto(
        "/wycena",
        { waitUntil: "load" },
      );
      await dismissConsent(page);

      const form = await openSubmitForm(page);

      await page.route(
        "**/contact/messages",
        async (route) => {
          if (failure.status === undefined) {
            await route.abort("failed");
            return;
          }

          await route.fulfill({
            body: JSON.stringify({ message: "failure" }),
            contentType: "application/json",
            headers: { "access-control-allow-origin": WEBSITE_ORIGIN },
            status: failure.status,
          });
        },
      );

      await form.getByLabel("Twój e-mail")
        .fill("failure@example.com");
      await form.getByRole(
        "button",
        { name: "Wyślij konfigurację" },
      )
        .click();

      await expect(form.getByRole("alert"))
        .toHaveText(failure.alert);

      await page.unroute("**/contact/messages");
    }
  },
);
