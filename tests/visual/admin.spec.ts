import { type Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

const corsHeaders = {
  "Access-Control-Allow-Headers": "authorization,content-type",
  "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS",
  "Access-Control-Allow-Origin": "http://127.0.0.1:4174",
};

interface AdminApiMock {
  detail?: Record<string, unknown>
  detailStatus?: number
  messages?: Record<string, unknown>[]
  messagesBody?: unknown
  messagesStatus?: number
}

const mockAdminApi = async (
  page: Page,
  mock: AdminApiMock = {},
) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("mileszko_admin_access_token", "test-token");
  });

  await page.route(
    "https://api.admin.mileszko.pl/**",
    async (route) => {
      const request = route.request();
      const url = request.url();

      if (request.method() === "OPTIONS") {
        await route.fulfill({
          headers: corsHeaders,
          status: 204,
        });
        return;
      }

      let body: unknown;
      let status = 200;

      if (url.endsWith("/admin/config")) {
        body = {
          clientId: "test-client",
          cognitoDomain: "https://example.com",
          maxReplyLength: 20_000,
          redirectUri: "http://127.0.0.1:4174/",
        };
      }
      else if (url.endsWith("/admin/messages")) {
        body = mock.messagesBody ?? { messages: mock.messages ?? [] };
        status = mock.messagesStatus ?? 200;
      }
      else {
        body = {
          attachments: [],
          message: mock.detail ?? {},
        };
        status = mock.detailStatus ?? 200;
      }

      await route.fulfill({
        body: JSON.stringify(body),
        contentType: "application/json",
        headers: corsHeaders,
        status,
      });
    },
  );
};

test(
  "admin loads copy and an empty inbox",
  async ({ page }) => {
    await mockAdminApi(page);
    await page.goto("http://127.0.0.1:4174/");

    await expect(page)
      .toHaveTitle("Skrzynka kontaktowa | admin.mileszko.pl");
    await expect(page.getByText("Brak wiadomości."))
      .toBeVisible();
    await expect(page.getByRole(
      "button",
      { name: "Odśwież" },
    ))
      .toBeVisible();
  },
);

test(
  "admin interpolates API error details",
  async ({ page }) => {
    await mockAdminApi(
      page,
      {
        messagesBody: {
          code: "REPLY_INVALID",
          details: { maxLength: 12_345 },
          message: "Reply text is invalid.",
        },
        messagesStatus: 400,
      },
    );

    await page.goto("http://127.0.0.1:4174/");

    await expect(page.locator("#list-status"))
      .toHaveText(/maksymalnie 12\s345 znaków/);
    await expect(page.locator("#reply-text"))
      .toHaveJSProperty("maxLength", 20_000);
  },
);

test(
  "admin renders structured inbox metadata",
  async ({ page }) => {
    await mockAdminApi(
      page,
      {
        detail: {
          Cooperation: "MVP",
          Direction: "inbound",
          From: "jan@example.com",
          MessageId: "m1",
          Metadata: {
            cooperation: "MVP",
            nda: "Firma XYZ",
          },
          Nda: "Firma XYZ",
          ReceivedAt: "2026-11-30T10:00:00.000Z",
          ReplyTo: "jan@example.com",
          Source: "contact-form",
          Subject: "",
          Text: "Opis projektu.",
          To: "kontakt@b2b.mileszko.pl",
        },
        messages: [
          {
            Direction: "inbound",
            From: "jan@example.com",
            MessageId: "m1",
            ReceivedAt: "2026-11-30T10:00:00.000Z",
            Subject: "",
          },
        ],
      },
    );

    await page.goto("http://127.0.0.1:4174/");
    await page.getByRole(
      "button",
      { name: /\(bez tematu\)/ },
    )
      .click();

    await expect(page.locator("#message-metadata"))
      .toContainText("MVP Sprint");
    await expect(page.locator("#message-metadata"))
      .toContainText("Firma XYZ");
    await expect(page.locator("#message-body"))
      .toHaveText("Opis projektu.");
  },
);

test(
  "admin hides the authenticated shell until messages resolve",
  async ({ page }) => {
    await mockAdminApi(page);
    await page.route(
      "https://api.admin.mileszko.pl/admin/messages",
      async (route) => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        await route.fulfill({
          body: JSON.stringify({ messages: [] }),
          contentType: "application/json",
          headers: corsHeaders,
          status: 200,
        });
      },
    );

    await page.goto("http://127.0.0.1:4174/");

    await expect(page.locator("#auth-status"))
      .toBeVisible();
    await expect(page.locator(".topbar"))
      .toBeHidden();
    await expect(page.locator(".layout"))
      .toBeHidden();

    await expect(page.getByText("Brak wiadomości."))
      .toBeVisible();
    await expect(page.locator(".topbar"))
      .toBeVisible();
    await expect(page.locator("#auth-status"))
      .toBeHidden();
  },
);

test(
  "admin renders the configurator dossier from message metadata",
  async ({ page }) => {
    await mockAdminApi(
      page,
      {
        detail: {
          Cooperation: "MVP_APP",
          Direction: "inbound",
          From: "jan@example.com",
          MessageId: "m-config",
          Metadata: {
            configuration: {
              contextItems: ["MOD. 01", "MVP"],
              extraNoteLabel: "Komentarz klienta",
              lineItems: [
                {
                  label: "Aplikacja i MVP",
                  priceDeltaLabel: "35 000 – 52 500 zł netto",
                },
              ],
              moduleCode: "MOD. 01",
              moduleTitle: "Budowa aplikacji webowych i SaaS MVP",
              opexLabel: "300 – 1 500 zł netto / mies.",
              resumeUrl: "https://mileszko.pl/wycena?t=mvp",
              safeStartLabel: "Start od Etapu 1",
              timelineLabel: "6 – 10 tygodni",
              totalLabel: "35 000 – 52 500 zł netto",
            },
            cooperation: "MVP_APP",
          },
          ReceivedAt: "2026-12-07T10:00:00.000Z",
          ReplyTo: "jan@example.com",
          Source: "configurator",
          Subject: "Wycena online",
          Text: "Komentarz klienta.",
          To: "kontakt@b2b.mileszko.pl",
        },
        messages: [
          {
            Direction: "inbound",
            From: "jan@example.com",
            MessageId: "m-config",
            ReceivedAt: "2026-12-07T10:00:00.000Z",
            Subject: "Wycena online",
          },
        ],
      },
    );

    await page.goto("http://127.0.0.1:4174/");
    await page.getByRole("button", { name: /Wycena online/ })
      .click();

    const dossier = page.locator("#message-configuration");

    await expect(dossier)
      .toBeVisible();
    await expect(dossier)
      .toContainText("MOD. 01");
    await expect(dossier)
      .toContainText("35 000 – 52 500 zł netto");
    await expect(dossier)
      .toContainText("6 – 10 tygodni");
    await expect(dossier.getByRole("link", { name: /Otwórz konfigurację/ }))
      .toHaveAttribute("href", "https://mileszko.pl/wycena?t=mvp");
  },
);
