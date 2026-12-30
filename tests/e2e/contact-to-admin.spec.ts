import { type APIRequestContext, type Page } from "@playwright/test";

import { dismissConsent, expect, test } from "./fixtures";
import { API_ORIGIN } from "./helpers/apiOrigin";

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
  async ({ adminInbox, apiRequest, page }) => {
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
      { name: "Budowa aplikacji webowej, MVP lub fundamentu pod vibecoding" },
    )
      .click();
    await expect(cooperation)
      .toContainText("Budowa aplikacji webowej");

    await cooperation.click();
    await page.getByRole(
      "option",
      { name: "Doradztwo technologiczne i stała opieka architekta" },
    )
      .click();
    await expect(cooperation)
      .toContainText("Doradztwo technologiczne");

    const referralSource = page.getByRole(
      "combobox",
      { name: "Wybierz źródło" },
    );

    await referralSource.click();
    await page.getByRole(
      "option",
      { name: "Asystent AI (ChatGPT / Perplexity / Claude)" },
    )
      .click();
    await expect(referralSource)
      .toContainText("Asystent AI");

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
    await expect(referralSource)
      .toContainText("Wybierz źródło");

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

    await adminInbox.goto();

    const inboxMessage = adminInbox.messageButton(new RegExp(SUBJECT));

    await expect(inboxMessage)
      .toBeVisible();
    await inboxMessage.click();

    await expect(adminInbox.body)
      .toHaveText(DESCRIPTION);
    await expect(adminInbox.metadata)
      .toContainText("Doradztwo technologiczne i stała opieka architekta");
    await expect(adminInbox.metadata)
      .toContainText("Źródło kontaktu");
    await expect(adminInbox.metadata)
      .toContainText("Asystent AI (ChatGPT / Perplexity / Claude)");
    await expect(adminInbox.replyForm.getByRole(
      "button",
      { name: "Usuń wiadomość" },
    ))
      .toHaveCount(0);

    const attachmentLink = adminInbox.attachmentLink("brief.txt");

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

    await adminInbox.sendReply(
      "Dziękuję za zgłoszenie. Odpowiadam w 1 dzień roboczy.",
    );

    await expect(adminInbox.actionStatus)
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

    await adminInbox.deleteSelectedMessage();

    await expect(adminInbox.detailStatus)
      .toHaveText("Wiadomość została usunięta.");
    await expect(adminInbox.messageSubjects)
      .toHaveText([`Re: ${SUBJECT}`]);

    const outboundMessage = adminInbox.messageButton(
      new RegExp(`Re: ${SUBJECT}`),
    );

    await outboundMessage.click();
    await expect(adminInbox.replyForm)
      .toBeHidden();
    await expect(adminInbox.body)
      .toContainText("Dziękuję za zgłoszenie.");

    await adminInbox.deleteSelectedMessage();

    await expect(adminInbox.detailStatus)
      .toHaveText("Wiadomość została usunięta.");
    await expect(adminInbox.listStatus)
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
    { name: "Budowa aplikacji webowej, MVP lub fundamentu pod vibecoding" },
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

test(
  "focuses, scrolls to, and summarizes missing required field on submit",
  async ({ page }) => {
    await page.goto(
      "/kontakt",
      { waitUntil: "load" },
    );
    await dismissConsent(page);

    await page.getByLabel("Twój adres e-mail")
      .fill(BUYER_EMAIL);
    await page.getByLabel("Temat zgłoszenia")
      .fill(SUBJECT);

    const submit = page.getByRole(
      "button",
      { name: /Wyślij zgłoszenie/ },
    );

    await submit.scrollIntoViewIfNeeded();
    await page.evaluate(() => {
      globalThis.scrollBy(0, 320);
    });
    await submit.click();

    const description = page.getByLabel("Opis problemu lub celu");
    const summaryAlert = page.getByRole("alert")
      .filter({ hasText: /Uzupełnij wymagane pola przed wysłaniem/ });

    await expect(description)
      .toBeFocused();
    await expect(description)
      .toBeInViewport();
    await expect(summaryAlert)
      .toBeVisible();

    await description.fill(DESCRIPTION);
    await expect(summaryAlert)
      .toBeHidden();
  },
);

test(
  "submits contact form without selecting optional cooperation model",
  async ({ adminInbox, apiRequest, page }) => {
    await page.goto(
      "/kontakt",
      { waitUntil: "load" },
    );
    await dismissConsent(page);

    await page.getByLabel("Twój adres e-mail")
      .fill(BUYER_EMAIL);
    await page.getByLabel("Temat zgłoszenia")
      .fill("Szybkie pytanie bez modelu współpracy");
    await page.getByLabel("Opis problemu lub celu")
      .fill(DESCRIPTION);

    await page.getByRole(
      "button",
      { name: /Wyślij zgłoszenie/ },
    )
      .click();

    await expect(page.getByText(/Dziękuję za zgłoszenie/))
      .toBeVisible();
    await expect.poll(
      async () => (await readOutbox(apiRequest)).length,
    )
      .toBe(2);

    await adminInbox.goto();

    const inboxMessage = adminInbox.messageButton(
      /Szybkie pytanie bez modelu współpracy/,
    );

    await expect(inboxMessage)
      .toBeVisible();
    await inboxMessage.click();
    await expect(adminInbox.metadata)
      .toContainText("Inny / jeszcze nie wiem");
  },
);

test(
  "preserves contact draft across privacy-policy navigation and clears on submit",
  async ({ page }) => {
    await page.goto(
      "/kontakt",
      { waitUntil: "load" },
    );
    await dismissConsent(page);

    const privacyLinks = page.locator(
      "p a[href='/polityki/polityka-prywatnosci']",
    );

    await expect(privacyLinks)
      .toHaveCount(2);
    await expect(privacyLinks.nth(0))
      .toHaveAttribute("target", "_blank");
    await expect(privacyLinks.nth(1))
      .toHaveAttribute("target", "_blank");

    await page.getByLabel("Twój adres e-mail")
      .fill(BUYER_EMAIL);
    await page.getByLabel("Temat zgłoszenia")
      .fill(SUBJECT);
    await page.getByLabel("Opis problemu lub celu")
      .fill(DESCRIPTION);
    await page.getByLabel("Dane do NDA (opcjonalnie)")
      .fill("Acme sp. z o.o., NIP 1234567890");

    const cooperation = page.getByRole(
      "combobox",
      { name: "Wybierz model współpracy" },
    );

    await cooperation.click();
    await page.getByRole(
      "option",
      { name: "Automatyzacja procesów, integracje lub bezpieczne wdrożenie AI" },
    )
      .click();

    const referralSource = page.getByRole(
      "combobox",
      { name: "Wybierz źródło" },
    );

    await referralSource.click();
    await page.getByRole(
      "option",
      { name: "LinkedIn" },
    )
      .click();

    await page.goto(
      "/polityki/polityka-prywatnosci",
      { waitUntil: "load" },
    );
    await page.goBack({ waitUntil: "load" });

    await expect(page.getByLabel("Twój adres e-mail"))
      .toHaveValue(BUYER_EMAIL);
    await expect(page.getByLabel("Temat zgłoszenia"))
      .toHaveValue(SUBJECT);
    await expect(page.getByLabel("Opis problemu lub celu"))
      .toHaveValue(DESCRIPTION);
    await expect(page.getByLabel("Dane do NDA (opcjonalnie)"))
      .toHaveValue("Acme sp. z o.o., NIP 1234567890");
    await expect(cooperation)
      .toContainText("Automatyzacja procesów");
    await expect(referralSource)
      .toContainText("LinkedIn");

    await page.getByRole(
      "button",
      { name: /Wyślij zgłoszenie/ },
    )
      .click();
    await expect(page.getByText(/Dziękuję za zgłoszenie/))
      .toBeVisible();

    await page.reload({ waitUntil: "load" });
    await expect(page.getByLabel("Twój adres e-mail"))
      .toHaveValue("");
    await expect(page.getByLabel("Temat zgłoszenia"))
      .toHaveValue("");
    await expect(cooperation)
      .toContainText("Wybierz model współpracy");
    await expect(referralSource)
      .toContainText("Wybierz źródło");
  },
);
