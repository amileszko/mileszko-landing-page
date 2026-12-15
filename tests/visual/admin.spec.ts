import { expect, type Page, test } from "@playwright/test";

import { mockAdminInbox } from "../e2e/helpers/adminApiMock";
import { createAdminInboxPage } from "../e2e/pages/adminInboxPage";

const WEBSITE_ORIGIN = "http://127.0.0.1:4173";

test.use({
  baseURL: "http://127.0.0.1:4174",
  colorScheme: "light",
  timezoneId: "Europe/Warsaw",
});

const summaries = [
  {
    Direction: "inbound",
    From: "anna@example.com",
    MessageId: "m-visual-1",
    ReceivedAt: "2026-12-09T10:00:00.000Z",
    Subject: "Wycena z konfiguratora",
  },
  {
    Direction: "inbound",
    From: "spoofed@example.com",
    MessageId: "m-visual-2",
    Quarantined: true,
    ReceivedAt: "2026-12-10T10:00:00.000Z",
    Subject: "Podejrzana wiadomość",
  },
  {
    Direction: "outbound",
    From: "kontakt@b2b.mileszko.pl",
    MessageId: "m-visual-3",
    ReceivedAt: "2026-12-11T10:00:00.000Z",
    Subject: "Odpowiedź do klienta",
  },
] as const;

const configuratorDetail = {
  attachments: [
    {
      filename: "specyfikacja.pdf",
      id: "a-visual-1",
      url: "https://files.example.com/specyfikacja.pdf",
    },
  ],
  message: {
    ...summaries[0],
    Metadata: {
      configuration: {
        contextItems: [
          "Płatności",
          "Panel",
        ],
        extraNoteLabel: "Doprecyzowanie po warsztacie.",
        lineItems: [
          {
            label: "Płatności",
            priceDeltaLabel: "+ 8 000 zł",
          },
        ],
        moduleCode: "MVP",
        moduleTitle: "Aplikacja MVP",
        opexLabel: "1 500 zł / mies.",
        resumeUrl: `${WEBSITE_ORIGIN}/wycena?t=mvp`,
        safeStartLabel: "Warsztat i zakres.",
        timelineLabel: "8 tygodni",
        totalLabel: "63 500 zł",
      },
      cooperation: "MVP",
    },
    Text: "Proszę o wycenę opisaną w konfiguratorze.",
    To: "kontakt@b2b.mileszko.pl",
  },
};

const outboundDetail = {
  attachments: [],
  message: {
    ...summaries[2],
    Text: "Dziękuję za wiadomość. Wracam z odpowiedzią.",
    To: "anna@example.com",
  },
};

const detailFor = (messageId: string) => {
  if (messageId === "m-visual-1") {
    return configuratorDetail;
  }

  if (messageId === "m-visual-3") {
    return outboundDetail;
  }

  return {
    attachments: [],
    message: {
      ...summaries[1],
      Text: "Treść podejrzanej wiadomości.",
      To: "kontakt@b2b.mileszko.pl",
    },
  };
};

const capture = async (
  page: Page,
  name: string,
) => {
  await page.evaluate(() => document.fonts.ready);
  await expect(page)
    .toHaveScreenshot(
      name,
      {
        animations: "disabled",
        caret: "hide",
        fullPage: true,
      },
    );
};

const openInbox = async (page: Page) => {
  await mockAdminInbox(
    page,
    {
      detailBody: detailFor,
      messagesBody: { messages: summaries },
    },
  );

  const adminInbox = createAdminInboxPage(page);

  await adminInbox.goto();
  await expect(adminInbox.messageButton(/Wycena z konfiguratora/))
    .toBeVisible();

  return adminInbox;
};

test(
  "admin list matches the visual baseline",
  async ({ page }) => {
    const adminInbox = await openInbox(page);

    await expect(adminInbox.detailStatus)
      .toHaveText("Wybierz wiadomość z listy.");
    await capture(
      page,
      "admin-list.png",
    );
  },
);

test(
  "admin configurator detail matches the visual baseline",
  async ({ page }) => {
    const adminInbox = await openInbox(page);

    await adminInbox.openMessage(/Wycena z konfiguratora/);
    await expect(adminInbox.configurationDossier)
      .toBeVisible();
    await expect(adminInbox.replyForm)
      .toBeVisible();
    await capture(
      page,
      "admin-detail-dossier.png",
    );
  },
);

test(
  "admin outbound detail matches the visual baseline",
  async ({ page }) => {
    const adminInbox = await openInbox(page);

    await adminInbox.openMessage(/Odpowiedź do klienta/);
    await expect(adminInbox.replyForm)
      .toBeHidden();
    await expect(adminInbox.body)
      .toBeVisible();
    await capture(
      page,
      "admin-detail-outbound.png",
    );
  },
);

test(
  "admin login retry matches the visual baseline",
  async ({ page }) => {
    await mockAdminInbox(page);
    await page.goto("/?error=access_denied");
    await expect(page.getByRole(
      "button",
      { name: "Spróbuj ponownie" },
    ))
      .toBeVisible();
    await capture(
      page,
      "admin-login-retry.png",
    );
  },
);
