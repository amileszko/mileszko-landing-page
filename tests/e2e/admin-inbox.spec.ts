import { type APIRequestContext, type Page } from "@playwright/test";

import { expectNoA11yViolations } from "./a11y";
import { expect, test } from "./fixtures";

const API_ORIGIN = "http://127.0.0.1:4175";
const ADMIN_ORIGIN = "http://127.0.0.1:4174";
const ADMIN_API = `${API_ORIGIN}/admin`;
const TRICKY_MESSAGE_ID = "inbound/race+42@mail.example.com";
const XSS_SUBJECT = "<img src=x onerror=alert(1)>";

const corsHeaders = {
  "access-control-allow-headers": "authorization,content-type",
  "access-control-allow-methods": "GET,POST,DELETE,OPTIONS",
  "access-control-allow-origin": ADMIN_ORIGIN,
};

const rawInboundEmail = [
  "From: Mailer <mailer@example.com>",
  "To: kontakt@b2b.mileszko.pl",
  `Subject: ${XSS_SUBJECT}`,
  `Message-ID: <${TRICKY_MESSAGE_ID}>`,
  "Date: Tue, 9 Dec 2026 10:00:00 +0000",
  "MIME-Version: 1.0",
  'Content-Type: multipart/mixed; boundary="e2e-boundary"',
  "",
  "--e2e-boundary",
  'Content-Type: text/plain; charset="utf-8"',
  "",
  '<script>alert("xss")</script>',
  "Opis <img src=x onerror=alert(1)>",
  "--e2e-boundary",
  'Content-Type: text/html; charset="utf-8"',
  'Content-Disposition: attachment; filename="page.html"',
  "",
  '<html><body><script>alert("attachment")</script></body></html>',
  "--e2e-boundary--",
  "",
].join("\r\n");

const readOutbox = async (request: APIRequestContext) => {
  const response = await request.get(`${API_ORIGIN}/__test__/outbox`);
  const body = await response.json() as {
    emails: {
      Content?: {
        Raw?: { Data?: string }
      }
      Destination?: { ToAddresses?: string[] }
    }[]
  };

  return body.emails;
};

interface AdminInboxMockOptions {
  firstDetailRelease?: Promise<void>
  firstDetailStarted?: () => void
  messagesBody?: unknown
  messagesRelease?: Promise<void>
  messagesStarted?: () => void
  messagesStatus?: number
}

const mockAdminInbox = async (
  page: Page,
  options: AdminInboxMockOptions = {},
) => {
  await page.addInitScript(
    () => {
      sessionStorage.setItem("mileszko_admin_access_token", "race-token");
    },
  );

  await page.route(
    `${ADMIN_API}/**`,
    async (route) => {
      const request = route.request();

      if (request.method() === "OPTIONS") {
        await route.fulfill({
          headers: corsHeaders,
          status: 204,
        });
        return;
      }

      const url = request.url();

      if (url.endsWith("/admin/config")) {
        await route.fulfill({
          body: JSON.stringify({
            clientId: "race-client",
            cognitoDomain: `${API_ORIGIN}/__test__/oauth`,
            maxReplyLength: 20_000,
            redirectUri: `${ADMIN_ORIGIN}/`,
          }),
          contentType: "application/json",
          headers: corsHeaders,
          status: 200,
        });
        return;
      }

      if (url.endsWith("/admin/messages")) {
        options.messagesStarted?.();

        if (options.messagesRelease) {
          await options.messagesRelease;
        }

        try {
          await route.fulfill({
            body: JSON.stringify(options.messagesBody ?? {
              messages: [
                {
                  Direction: "inbound",
                  From: "first@example.com",
                  MessageId: "m-race-1",
                  ReceivedAt: "2026-12-09T10:00:00.000Z",
                  Subject: "First race message",
                },
                {
                  Direction: "inbound",
                  From: "second@example.com",
                  MessageId: "m-race-2",
                  ReceivedAt: "2026-12-09T10:01:00.000Z",
                  Subject: "Second race message",
                },
              ],
            }),
            contentType: "application/json",
            headers: corsHeaders,
            status: options.messagesStatus ?? 200,
          });
        }
        catch { /* the page may close while the response is pending */ }

        return;
      }

      const isFirst = url.includes("m-race-1");

      if (isFirst && options.firstDetailRelease) {
        options.firstDetailStarted?.();
        await options.firstDetailRelease;
      }

      try {
        await route.fulfill({
          body: JSON.stringify({
            attachments: [],
            message: {
              Direction: "inbound",
              From: isFirst ? "first@example.com" : "second@example.com",
              MessageId: isFirst ? "m-race-1" : "m-race-2",
              ReceivedAt: isFirst ?
                "2026-12-09T10:00:00.000Z" :
                "2026-12-09T10:01:00.000Z",
              ReplyTo: isFirst ? "first@example.com" : "second@example.com",
              Source: "contact-form",
              Subject: isFirst ? "First race message" : "Second race message",
              Text: isFirst ? "First body" : "Second body",
              To: "kontakt@b2b.mileszko.pl",
            },
          }),
          contentType: "application/json",
          headers: corsHeaders,
          status: 200,
        });
      }
      catch { /* the first request is aborted before this response lands */ }
    },
  );
};

test.beforeEach(
  async ({ apiRequest }) => {
    await apiRequest.post(`${API_ORIGIN}/__test__/reset`);
  },
);

test(
  "inbound email with a path-like Message-ID, XSS content and HTML attachment stays inert",
  async ({ apiRequest, page }) => {
    const injection = await apiRequest.post(
      `${API_ORIGIN}/__test__/inbound-email`,
      {
        data: {
          key: "inbound/xss.eml",
          raw: rawInboundEmail,
        },
      },
    );

    expect(injection.status())
      .toBe(200);

    let unexpectedDialog: string | undefined;

    page.on(
      "dialog",
      async (dialog) => {
        if (
          dialog.type() === "confirm" &&
          dialog.message()
            .includes("Usunąć")
        ) {
          await dialog.accept();
          return;
        }

        unexpectedDialog = dialog.message();
        await dialog.dismiss();
      },
    );

    await page.goto(ADMIN_ORIGIN);

    const inboxMessage = page.getByRole(
      "button",
      { name: /img src=x onerror=alert\(1\)/ },
    );

    await expect(inboxMessage)
      .toBeVisible();
    await inboxMessage.click();

    await expect(page.locator("#message-body"))
      .toContainText('<script>alert("xss")</script>');
    await expect(page.locator("#message-body script, #message-body img"))
      .toHaveCount(0);
    expect(unexpectedDialog)
      .toBeUndefined();

    const attachmentLink = page.locator("#message-attachments a")
      .filter({ hasText: "page.html" });

    await expect(attachmentLink)
      .toBeVisible();

    const attachmentHref = await attachmentLink.getAttribute("href");

    if (!attachmentHref) {
      throw new Error("Expected an attachment URL.");
    }

    const attachmentUrl = new URL(attachmentHref);

    expect(attachmentUrl.searchParams.get("contentType"))
      .toBe("application/octet-stream");
    expect(attachmentUrl.searchParams.get("disposition"))
      .toBe(
        'attachment; filename="page.html"; filename*=UTF-8\'\'page.html',
      );

    const download = await apiRequest.get(attachmentUrl.href);

    expect(download.status())
      .toBe(200);
    expect(download.headers()["content-type"])
      .toBe("application/octet-stream");
    expect(download.headers()["content-disposition"])
      .toBe(
        'attachment; filename="page.html"; filename*=UTF-8\'\'page.html',
      );
    await expectNoA11yViolations(page, "admin inbox with reply form");

    await page.locator("#reply-text")
      .fill("Odpowiedź na wiadomość z nietypowym Message-ID.");
    await page.locator("#send-reply")
      .click();

    await expect(page.locator("#action-status"))
      .toHaveText("Odpowiedź została wysłana.");
    await expect.poll(
      async () => (await readOutbox(apiRequest)).length,
    )
      .toBe(1);

    const reply = (await readOutbox(apiRequest))[0];
    const replyRaw = Buffer.from(
      reply.Content?.Raw?.Data ?? "",
      "base64",
    )
      .toString("utf8");

    expect(reply.Destination?.ToAddresses)
      .toEqual(["mailer@example.com"]);
    expect(replyRaw)
      .toContain(`In-Reply-To: <${TRICKY_MESSAGE_ID}>`);

    await page.locator("#delete-message")
      .click();

    await expect(page.locator("#detail-status"))
      .toHaveText("Wiadomość została usunięta.");
    await expect(page.locator("#message-list strong"))
      .toHaveText([`Re: ${XSS_SUBJECT}`]);
    expect(unexpectedDialog)
      .toBeUndefined();
  },
);

test(
  "a stale message detail response does not replace the latest selection",
  async ({ page }) => {
    const firstDetailRelease = Promise.withResolvers<undefined>();
    const firstDetailStarted = Promise.withResolvers<undefined>();

    await mockAdminInbox(
      page,
      {
        firstDetailRelease: firstDetailRelease.promise,
        firstDetailStarted: () => {
          firstDetailStarted.resolve(undefined);
        },
      },
    );
    await page.goto(ADMIN_ORIGIN);

    await expect(page.getByRole(
      "button",
      { name: /First race message/ },
    ))
      .toBeVisible();

    await page.getByRole(
      "button",
      { name: /First race message/ },
    )
      .click();
    await firstDetailStarted.promise;

    const abortedFirstRequest = page.waitForEvent(
      "requestfailed",
      request => request.url()
        .endsWith("/admin/messages/m-race-1"),
    );

    await page.getByRole(
      "button",
      { name: /Second race message/ },
    )
      .click();

    await expect(page.locator("#message-body"))
      .toHaveText("Second body");
    await abortedFirstRequest;
    firstDetailRelease.resolve(undefined);

    await expect(page.locator("#message-body"))
      .toHaveText("Second body");
    await expect(page.getByRole(
      "button",
      { name: /First race message/ },
    ))
      .toHaveAttribute("aria-current", "false");
    await expect(page.getByRole(
      "button",
      { name: /Second race message/ },
    ))
      .toHaveAttribute("aria-current", "true");
  },
);

test(
  "an OAuth error shows a manual retry instead of redirecting in a loop",
  async ({ page }) => {
    await page.goto(`${ADMIN_ORIGIN}/?error=access_denied`);

    await expect(page.locator("#list-status"))
      .toContainText("Logowanie nie powiodło się.");
    await expect(page.getByRole(
      "button",
      { name: "Spróbuj ponownie" },
    ))
      .toBeVisible();
    await expect(page)
      .toHaveURL(`${ADMIN_ORIGIN}/`);
  },
);

test(
  "admin interpolates API error details",
  async ({ expectedConsoleErrors, page }) => {
    expectedConsoleErrors.push(
      /Failed to load resource: the server responded with a status of 400/,
    );

    await mockAdminInbox(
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
    await page.goto(ADMIN_ORIGIN);

    await expect(page.locator("#list-status"))
      .toHaveText(/maksymalnie 12\s345 znaków/);
    await expect(page.locator("#reply-text"))
      .toHaveJSProperty("maxLength", 20_000);
  },
);

test(
  "admin hides the authenticated shell until messages resolve",
  async ({ page }) => {
    const messagesRelease = Promise.withResolvers<undefined>();
    const messagesStarted = Promise.withResolvers<undefined>();

    await mockAdminInbox(
      page,
      {
        messagesBody: { messages: [] },
        messagesRelease: messagesRelease.promise,
        messagesStarted: () => {
          messagesStarted.resolve(undefined);
        },
      },
    );
    await page.goto(ADMIN_ORIGIN);
    await messagesStarted.promise;

    await expect(page.locator("#auth-status"))
      .toBeVisible();
    await expect(page.locator(".topbar"))
      .toBeHidden();
    await expect(page.locator(".layout"))
      .toBeHidden();

    messagesRelease.resolve(undefined);

    await expect(page.getByText("Brak wiadomości."))
      .toBeVisible();
    await expect(page.locator(".topbar"))
      .toBeVisible();
    await expect(page.locator("#auth-status"))
      .toBeHidden();
    await expect(page)
      .toHaveTitle("Skrzynka kontaktowa | admin.mileszko.pl");
  },
);

test(
  "quarantined inbound email shows a visible warning",
  async ({ apiRequest, page }) => {
    const raw = [
      "From: Spoofed <spoofed@example.com>",
      "To: kontakt@b2b.mileszko.pl",
      "Subject: Podejrzana wiadomość",
      "Message-ID: <quarantined@mail.gmail.com>",
      "Date: Wed, 10 Dec 2026 10:00:00 +0000",
      "Authentication-Results: mx.example; spf=fail dkim=pass dmarc=fail",
      "X-SES-Spam-Verdict: FAIL",
      "Content-Type: text/plain; charset=utf-8",
      "",
      "Treść podejrzanej wiadomości.",
    ].join("\r\n");
    const injection = await apiRequest.post(
      `${API_ORIGIN}/__test__/inbound-email`,
      {
        data: {
          key: "inbound/quarantined.eml",
          raw,
        },
      },
    );

    expect(injection.status())
      .toBe(200);

    await page.goto(ADMIN_ORIGIN);

    const inboxMessage = page.getByRole(
      "button",
      { name: /Podejrzana wiadomość/ },
    );

    await expect(inboxMessage)
      .toContainText("Kwarantanna");
    await inboxMessage.click();

    await expect(page.locator("#message-metadata"))
      .toContainText("Kwarantanna");
    await expect(page.locator("#message-metadata"))
      .toContainText("Wiadomość oznaczona jako podejrzana");
  },
);

test(
  "recovers from an invalid OAuth code without a redirect loop",
  async ({ expectedConsoleErrors, page }) => {
    expectedConsoleErrors.push(
      /Failed to load resource: the server responded with a status of 400/,
    );

    await page.addInitScript(() => {
      sessionStorage.setItem("mileszko_admin_code_verifier", "verifier");
      sessionStorage.setItem("mileszko_admin_oauth_state", "state");
    });
    await page.goto(`${ADMIN_ORIGIN}/?code=invalid&state=state`);

    await expect(page.locator("#list-status"))
      .toContainText("Logowanie nie powiodło się.");
    await expect(page.getByRole(
      "button",
      { name: "Spróbuj ponownie" },
    ))
      .toBeVisible();
    await expect(page)
      .toHaveURL(`${ADMIN_ORIGIN}/`);
  },
);
