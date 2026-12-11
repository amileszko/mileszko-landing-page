import { type APIRequestContext, type Page } from "@playwright/test";

import { dismissConsent, expect, test } from "./fixtures";

const API_ORIGIN = "http://127.0.0.1:4175";
const ADMIN_ORIGIN = "http://127.0.0.1:4174";
const BUYER_EMAIL = "buyer@example.com";
const SUBJECT = "Golden E2E subject";
const DESCRIPTION = "Golden E2E description.";

interface SesOutboxEmail {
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
}

const readOutbox = async (
  request: APIRequestContext,
): Promise<SesOutboxEmail[]> => {
  const response = await request.get(`${API_ORIGIN}/__test__/outbox`);
  const body = await response.json() as { emails: SesOutboxEmail[] };

  return body.emails;
};

const recipients = (email: SesOutboxEmail): string[] =>
  email.Destination?.ToAddresses ?? [];

test.beforeEach(
  async ({ apiRequest }) => {
    await apiRequest.post(`${API_ORIGIN}/__test__/reset`);
  },
);

test(
  "contact form, attachments and admin reply/delete round-trip through the local stack",
  async ({ apiRequest, page }) => {
    await page.goto(
      "/kontakt",
      { waitUntil: "load" },
    );
    await dismissConsent(page);

    const fileInput = page.locator('input[type="file"]');

    await fileInput.setInputFiles({
      buffer: Buffer.from("MZ"),
      mimeType: "application/octet-stream",
      name: "payload.exe",
    });
    await expect(page.getByText("Nieobsługiwany typ pliku."))
      .toBeVisible();
    await expect(page.getByText("payload.exe"))
      .toBeHidden();

    const attachment = {
      buffer: Buffer.from("Załącznik E2E."),
      mimeType: "text/plain",
      name: "brief.txt",
    };

    await fileInput.setInputFiles(attachment);
    await expect(page.getByText("brief.txt"))
      .toBeVisible();
    await page.getByRole(
      "button",
      { name: "Usuń" },
    )
      .click();
    await expect(page.getByText("brief.txt"))
      .toBeHidden();

    await fileInput.setInputFiles(attachment);
    await expect(page.getByText("brief.txt"))
      .toBeVisible();

    await page.getByLabel("Twój adres e-mail")
      .fill(BUYER_EMAIL);
    await page.getByLabel("Temat zgłoszenia")
      .fill(SUBJECT);
    await page.getByLabel("Opis problemu lub celu")
      .fill(DESCRIPTION);

    const cooperation = page.getByRole(
      "combobox",
      { name: "Wybierz model współpracy" },
    );

    await cooperation.click();
    await page.getByRole(
      "option",
      { name: "Budowa aplikacji webowej, SaaS, portalu klienta lub MVP" },
    )
      .click();
    await expect(cooperation)
      .toContainText("Budowa aplikacji webowej");

    await cooperation.click();
    await page.getByRole(
      "option",
      { name: "Doradztwo technologiczne lub wsparcie architekta" },
    )
      .click();
    await expect(cooperation)
      .toContainText("Doradztwo technologiczne");

    await page.getByRole(
      "button",
      { name: /Wyślij/ },
    )
      .click();

    await expect(page.getByText(/Dziękuję za zgłoszenie/))
      .toBeVisible();
    await expect(page.getByText("brief.txt"))
      .toBeHidden();
    await expect(cooperation)
      .toContainText("Wybierz model współpracy");

    await expect.poll(
      async () => (await readOutbox(apiRequest)).length,
    )
      .toBe(2);

    const outbox = await readOutbox(apiRequest);
    const hasDelivered = outbox.some(email =>
      recipients(email)
        .includes(BUYER_EMAIL));
    const hasNotification = outbox.some(email =>
      recipients(email)
        .includes("owner@example.com"));

    if (!hasDelivered || !hasNotification) {
      throw new Error("Expected delivered and notification emails.");
    }

    await page.goto(ADMIN_ORIGIN);

    const inboxMessage = page.getByRole(
      "button",
      { name: new RegExp(SUBJECT) },
    );

    await expect(inboxMessage)
      .toBeVisible();
    await inboxMessage.click();

    await expect(page.locator("#message-body"))
      .toHaveText(DESCRIPTION);
    await expect(page.locator("#message-metadata"))
      .toContainText("Doradztwo technologiczne i wsparcie architekta");
    await expect(page.locator("#reply-form #delete-message"))
      .toHaveCount(0);

    const attachmentLink = page.locator("#message-attachments a")
      .filter({ hasText: "brief.txt" });

    await expect(attachmentLink)
      .toBeVisible();

    const attachmentUrl = await attachmentLink.getAttribute("href");

    expect(attachmentUrl)
      .toContain("/__test__/s3-presigned?");

    if (!attachmentUrl) {
      throw new Error("Expected an attachment URL.");
    }

    const download = await apiRequest.get(attachmentUrl);

    expect(download.status())
      .toBe(200);
    expect(download.headers()["content-disposition"])
      .toContain('filename="brief.txt"');
    expect(await download.text())
      .toBe("Załącznik E2E.");

    await page.locator("#reply-text")
      .fill("Dziękuję za zgłoszenie. Odpowiadam w 1 dzień roboczy.");
    await page.locator("#send-reply")
      .click();

    await expect(page.locator("#action-status"))
      .toHaveText("Odpowiedź została wysłana.");

    await expect.poll(
      async () => (await readOutbox(apiRequest)).length,
    )
      .toBe(3);

    const hasReply = (await readOutbox(apiRequest))
      .some((email) => {
        const hasRawContent = Boolean(email.Content?.Raw?.Data);

        return recipients(email)
          .includes(BUYER_EMAIL) && hasRawContent;
      });

    expect(hasReply)
      .toBe(true);

    page.once(
      "dialog",
      async (dialog) => {
        await dialog.accept();
      },
    );

    await page.locator("#delete-message")
      .click();

    await expect(page.locator("#detail-status"))
      .toHaveText("Wiadomość została usunięta.");
    await expect(page.locator("#message-list strong"))
      .toHaveText([`Re: ${SUBJECT}`]);

    const outboundMessage = page.getByRole(
      "button",
      { name: new RegExp(`Re: ${SUBJECT}`) },
    );

    await outboundMessage.click();
    await expect(page.locator("#reply-form"))
      .toBeHidden();
    await expect(page.locator("#message-body"))
      .toContainText("Dziękuję za zgłoszenie.");

    page.once(
      "dialog",
      async (dialog) => {
        await dialog.accept();
      },
    );
    await page.locator("#delete-message")
      .click();

    await expect(page.locator("#detail-status"))
      .toHaveText("Wiadomość została usunięta.");
    await expect(page.locator("#list-status"))
      .toHaveText("Brak wiadomości.");
  },
);

const submitContactForm = async (page: Page) => {
  await page.getByLabel("Twój adres e-mail")
    .fill(BUYER_EMAIL);
  await page.getByLabel("Temat zgłoszenia")
    .fill(SUBJECT);
  await page.getByLabel("Opis problemu lub celu")
    .fill(DESCRIPTION);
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
};

const submissionErrors = [
  {
    message: "Sprawdź poprawność pól formularza i spróbuj ponownie.",
    status: 400,
  },
  {
    message: "Załączniki są zbyt duże. Zmniejsz ich łączny rozmiar i spróbuj ponownie.",
    status: 413,
  },
  {
    message: "Wysłano zbyt wiele zgłoszeń. Odczekaj chwilę i spróbuj ponownie.",
    status: 429,
  },
  {
    message: "Wystąpił błąd po stronie serwera. Spróbuj ponownie później.",
    status: 500,
  },
] as const;

for (const scenario of submissionErrors) {
  test(
    `shows a specific contact alert for HTTP ${scenario.status}`,
    async ({ expectedConsoleErrors, page }) => {
      expectedConsoleErrors.push("Failed to load resource");

      await page.route(
        "**/contact/messages",
        async (route) => {
          await route.fulfill({
            body: "",
            status: scenario.status,
          });
        },
      );
      await page.goto(
        "/kontakt",
        { waitUntil: "load" },
      );
      await dismissConsent(page);
      await submitContactForm(page);

      await expect(page.getByText(scenario.message))
        .toBeVisible();
    },
  );
}

test(
  "shows an offline contact alert when the request cannot reach the API",
  async ({ expectedConsoleErrors, page }) => {
    expectedConsoleErrors.push("Failed to load resource");

    await page.route(
      "**/contact/messages",
      route => route.abort(),
    );
    await page.goto(
      "/kontakt",
      { waitUntil: "load" },
    );
    await dismissConsent(page);
    await submitContactForm(page);

    await expect(page.getByText(
      "Brak połączenia z internetem. Sprawdź sieć i spróbuj ponownie.",
    ))
      .toBeVisible();
  },
);
