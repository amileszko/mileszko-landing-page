import { MESSAGE_LIST_LIMIT } from "@mileszko-landing-page/inbox";
import { type APIRequestContext, type Page } from "@playwright/test";

import { expectNoA11yViolations } from "./a11y";
import { expect, test } from "./fixtures";
import { mockAdminInbox } from "./helpers/adminApiMock";
import { API_ORIGIN } from "./helpers/apiOrigin";
import { ADMIN_ORIGIN } from "./pages/adminInboxPage";

const TRICKY_MESSAGE_ID = "inbound/race+42@mail.example.com";
const XSS_SUBJECT = "<img src=x onerror=alert(1)>";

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

test.beforeEach(
  async ({ apiRequest }) => {
    await apiRequest.post(`${API_ORIGIN}/__test__/reset`);
  },
);

test(
  "inbound email with a path-like Message-ID, XSS content and HTML attachment stays inert",
  async ({ adminInbox, apiRequest, page }) => {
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

    const unexpectedDialogs: string[] = [];

    page.on(
      "dialog",
      async (dialog) => {
        unexpectedDialogs.push(`${dialog.type()}: ${dialog.message()}`);
        await dialog.dismiss();
      },
    );

    await adminInbox.goto();

    const inboxMessage = adminInbox.messageButton(
      /img src=x onerror=alert\(1\)/,
    );

    await expect(inboxMessage)
      .toBeVisible();
    await inboxMessage.click();

    await expect(adminInbox.body)
      .toContainText('<script>alert("xss")</script>');
    await expect(adminInbox.body.locator("script, img"))
      .toHaveCount(0);
    expect(unexpectedDialogs)
      .toEqual([]);

    const attachmentLink = adminInbox.attachmentLink("page.html");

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

    await adminInbox.sendReply(
      "Odpowiedź na wiadomość z nietypowym Message-ID.",
    );

    await expect(adminInbox.actionStatus)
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

    await adminInbox.deleteSelectedMessage();

    await expect(adminInbox.detailStatus)
      .toHaveText("Wiadomość została usunięta.");
    await expect(adminInbox.messageSubjects)
      .toHaveText([`Re: ${XSS_SUBJECT}`]);
    expect(unexpectedDialogs)
      .toEqual([]);
  },
);

test(
  "a stale message detail response does not replace the latest selection",
  async ({ adminInbox, page }) => {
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
    await adminInbox.goto();

    await expect(adminInbox.messageButton(/First race message/))
      .toBeVisible();

    await adminInbox.openMessage(/First race message/);
    await firstDetailStarted.promise;

    const abortedFirstRequest = page.waitForEvent(
      "requestfailed",
      request => request.url()
        .endsWith("/admin/messages/m-race-1"),
    );

    await adminInbox.openMessage(/Second race message/);

    await expect(adminInbox.body)
      .toHaveText("Second body");
    await abortedFirstRequest;
    firstDetailRelease.resolve(undefined);

    await expect(adminInbox.body)
      .toHaveText("Second body");
    await expect(adminInbox.messageButton(/First race message/))
      .toHaveAttribute("aria-current", "false");
    await expect(adminInbox.messageButton(/Second race message/))
      .toHaveAttribute("aria-current", "true");
  },
);

test(
  "an OAuth error shows a manual retry instead of redirecting in a loop",
  async ({ adminInbox, page }) => {
    await adminInbox.goto("?error=access_denied");

    await expect(adminInbox.listStatus)
      .toContainText("Logowanie nie powiodło się.");
    await expect(adminInbox.retryLoginButton)
      .toBeVisible();
    await expect(page)
      .toHaveURL(`${ADMIN_ORIGIN}/`);
  },
);

test(
  "admin interpolates API error details",
  async ({ adminInbox, expectedConsoleErrors, page }) => {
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
    await adminInbox.goto();

    await expect(adminInbox.listStatus)
      .toHaveText(/maksymalnie 12\s345 znaków/);
    await expect(adminInbox.replyText)
      .toHaveJSProperty("maxLength", 20_000);
  },
);

test(
  "admin hides the authenticated shell until messages resolve",
  async ({ adminInbox, page }) => {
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
    await adminInbox.goto();
    await messagesStarted.promise;

    await expect(adminInbox.authStatus)
      .toBeVisible();
    await expect(adminInbox.topBar)
      .toBeHidden();
    await expect(adminInbox.layout)
      .toBeHidden();

    messagesRelease.resolve(undefined);

    await expect(adminInbox.listStatus)
      .toHaveText("Brak wiadomości.");
    await expect(adminInbox.topBar)
      .toBeVisible();
    await expect(adminInbox.authStatus)
      .toBeHidden();
    await expect(page)
      .toHaveTitle("Skrzynka kontaktowa | admin.mileszko.pl");
  },
);

test(
  "quarantined inbound email shows a visible warning",
  async ({ adminInbox, apiRequest }) => {
    const raw = [
      "From: Spoofed <spoofed@example.com>",
      "To: kontakt@b2b.mileszko.pl",
      "Subject: Podejrzana wiadomość",
      "Message-ID: <quarantined@mail.gmail.com>",
      "Date: Wed, 10 Dec 2026 10:00:00 +0000",
      "Authentication-Results: mx.example; spf=fail dkim=pass dmarc=fail",
      "X-SES-Spam-Verdict: FAIL",
      "X-SES-Virus-Verdict: PASS",
      "MIME-Version: 1.0",
      'Content-Type: multipart/mixed; boundary="q1"',
      "",
      "--q1",
      "Content-Type: text/plain; charset=utf-8",
      "",
      "Treść podejrzanej wiadomości.",
      "--q1",
      'Content-Type: application/pdf; name="scan.pdf"',
      'Content-Disposition: attachment; filename="scan.pdf"',
      "Content-Transfer-Encoding: base64",
      "",
      Buffer.from("%PDF-1.4\n")
        .toString("base64"),
      "--q1--",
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

    await adminInbox.goto();

    const inboxMessage = adminInbox.messageButton(/Podejrzana wiadomość/);

    await expect(inboxMessage)
      .toContainText("Kwarantanna");
    await inboxMessage.click();

    await expect(adminInbox.metadata)
      .toContainText("Kwarantanna");
    await expect(adminInbox.metadata)
      .toContainText("Wiadomość oznaczona jako podejrzana");
    await expect(adminInbox.attachments)
      .toContainText("scan.pdf");
    await expect(adminInbox.attachments.getByRole("link"))
      .toHaveCount(0);
    await expect(adminInbox.attachments)
      .toContainText(
        "Pobieranie załączników zablokowane dla wiadomości w kwarantannie.",
      );
  },
);

test(
  "recovers from an invalid OAuth code without a redirect loop",
  async ({ adminInbox, expectedConsoleErrors, page }) => {
    expectedConsoleErrors.push(
      /Failed to load resource: the server responded with a status of 400/,
    );

    await page.addInitScript(() => {
      sessionStorage.setItem("mileszko_admin_code_verifier", "verifier");
      sessionStorage.setItem("mileszko_admin_oauth_state", "state");
    });
    await adminInbox.goto("?code=invalid&state=state");

    await expect(adminInbox.listStatus)
      .toContainText("Logowanie nie powiodło się.");
    await expect(adminInbox.retryLoginButton)
      .toBeVisible();
    await expect(page)
      .toHaveURL(`${ADMIN_ORIGIN}/`);
  },
);

const TOKEN_KEY = "mileszko_admin_access_token";
const CODE_CHALLENGE_PATTERN = /^[A-Za-z0-9_-]{43}$/u;

const cancelNavigation = (
  page: Page,
  urlPart: string,
) => page.route(
  `**${urlPart}**`,
  route => route.fulfill({ status: 204 }),
);

const clearedAdminToken = async (page: Page) => {
  const cleared = Promise.withResolvers<string | undefined>();

  await page.exposeBinding(
    "reportClearedAdminToken",
    (_source, value: string) => {
      cleared.resolve(value === "" ? undefined : value);
    },
  );
  await page.addInitScript((key: string) => {
    const removeItem = sessionStorage.removeItem.bind(sessionStorage);

    sessionStorage.removeItem = (itemKey: string) => {
      removeItem(itemKey);

      if (itemKey !== key) {
        return;
      }

      const browserGlobal = globalThis as unknown as {
        reportClearedAdminToken?: (token: string) => void
      };

      browserGlobal.reportClearedAdminToken?.(
        sessionStorage.getItem(key) ?? "",
      );
    };
  }, TOKEN_KEY);

  return { token: cleared.promise };
};

test(
  "redirects an anonymous visit to authorize with PKCE S256",
  async ({ adminInbox, page }) => {
    const authorizeRequest = page.waitForRequest(request =>
      request.url()
        .includes("/__test__/oauth/oauth2/authorize"));

    await adminInbox.goto();

    const params = new URL((await authorizeRequest).url()).searchParams;

    expect(params.get("response_type"))
      .toBe("code");
    expect(params.get("code_challenge_method"))
      .toBe("S256");
    expect(params.get("scope"))
      .toBe("openid email");
    expect(params.get("redirect_uri"))
      .toBe(`${ADMIN_ORIGIN}/`);
    expect(params.get("state")?.length ?? 0)
      .toBeGreaterThan(0);
    expect(params.get("code_challenge"))
      .toMatch(CODE_CHALLENGE_PATTERN);
    await expect(adminInbox.listStatus)
      .toHaveText("Brak wiadomości.");
  },
);

test(
  "a 401 clears the token and redirects to login",
  async ({ adminInbox, expectedConsoleErrors, page }) => {
    expectedConsoleErrors.push(
      /Failed to load resource: the server responded with a status of 401/,
    );

    const { token: tokenAfterClear } = await clearedAdminToken(page);

    await cancelNavigation(
      page,
      "/oauth2/authorize",
    );

    const authorizeRequest = page.waitForRequest(request =>
      request.url()
        .includes("/oauth2/authorize"));

    await mockAdminInbox(
      page,
      { messagesStatus: 401 },
    );
    await adminInbox.goto();
    await authorizeRequest;

    await expect(adminInbox.authStatus)
      .toHaveText("Sesja wygasła. Zaloguj się ponownie.");
    expect(await tokenAfterClear)
      .toBeUndefined();
  },
);

test(
  "logout clears the token and redirects to the Cognito logout URL",
  async ({ adminInbox, page }) => {
    const { token: tokenAfterClear } = await clearedAdminToken(page);

    await cancelNavigation(
      page,
      "/__test__/oauth/logout",
    );

    const logoutRequest = page.waitForRequest(request =>
      request.url()
        .includes("/__test__/oauth/logout"));

    await mockAdminInbox(page);
    await adminInbox.goto();
    await adminInbox.logoutButton.click();

    const params = new URL((await logoutRequest).url()).searchParams;

    expect(params.get("client_id"))
      .toBe("race-client");
    expect(params.get("logout_uri"))
      .toBe(`${ADMIN_ORIGIN}/`);
    expect(await tokenAfterClear)
      .toBeUndefined();
  },
);

test(
  "a failed login config request shows the config error",
  async ({ adminInbox, expectedConsoleErrors, page }) => {
    expectedConsoleErrors.push(
      /Failed to load resource: the server responded with a status of 500/,
    );

    await mockAdminInbox(
      page,
      { configStatus: 500 },
    );
    await adminInbox.goto();

    await expect(adminInbox.listStatus)
      .toHaveText("Nie udało się pobrać konfiguracji logowania.");
  },
);

test(
  "marks the admin page noindex and disallows robots",
  async ({ adminInbox, apiRequest, page }) => {
    await adminInbox.goto();

    await expect(page.locator("meta[name=robots]"))
      .toHaveAttribute("content", "noindex, nofollow");

    const robots = await apiRequest.get(`${ADMIN_ORIGIN}/robots.txt`);

    expect(robots.status())
      .toBe(200);
    expect(await robots.text())
      .toContain("Disallow: /");
  },
);

test(
  "refresh shows a message that arrived after the inbox opened",
  async ({ adminInbox, apiRequest }) => {
    await adminInbox.goto();
    await expect(adminInbox.listStatus)
      .toHaveText("Brak wiadomości.");

    const raw = [
      "From: Sender <sender@example.com>",
      "To: kontakt@b2b.mileszko.pl",
      "Subject: Odświeżona wiadomość",
      "Message-ID: <refresh@mail.example.com>",
      "Date: Thu, 11 Dec 2026 10:00:00 +0000",
      "Content-Type: text/plain; charset=utf-8",
      "",
      "Treść po odświeżeniu.",
    ].join("\r\n");
    const injection = await apiRequest.post(
      `${API_ORIGIN}/__test__/inbound-email`,
      {
        data: {
          key: "inbound/refresh.eml",
          raw,
        },
      },
    );

    expect(injection.status())
      .toBe(200);

    await adminInbox.refreshButton.click();
    await expect(adminInbox.messageButton(/Odświeżona wiadomość/))
      .toBeVisible();
  },
);

test(
  "loads the next page of messages",
  async ({ adminInbox, apiRequest }) => {
    for (let index = 0; index <= MESSAGE_LIST_LIMIT; index += 1) {
      const raw = [
        "From: Sender <sender@example.com>",
        "To: kontakt@b2b.mileszko.pl",
        `Subject: Pagination message ${index}`,
        `Message-ID: <pagination-${index}@mail.example.com>`,
        "Date: Thu, 11 Dec 2026 10:00:00 +0000",
        "Content-Type: text/plain; charset=utf-8",
        "",
        `Pagination body ${index}.`,
      ].join("\r\n");
      const injection = await apiRequest.post(
        `${API_ORIGIN}/__test__/inbound-email`,
        {
          data: {
            key: `inbound/pagination-${index}.eml`,
            raw,
          },
        },
      );

      expect(injection.status())
        .toBe(200);
    }

    await adminInbox.goto();
    await expect(adminInbox.messageSubjects)
      .toHaveCount(MESSAGE_LIST_LIMIT);
    await expect(adminInbox.messageButton(/Pagination message 0\b/))
      .toHaveCount(0);
    await expect(adminInbox.loadMoreButton)
      .toBeVisible();

    await adminInbox.loadMoreButton.click();

    await expect(adminInbox.messageSubjects)
      .toHaveCount(MESSAGE_LIST_LIMIT + 1);
    await expect(adminInbox.messageButton(/Pagination message 0\b/))
      .toBeVisible();
    await expect(adminInbox.loadMoreButton)
      .toBeHidden();
  },
);

test(
  "filters messages by direction and preserves the filter in the URL",
  async ({ adminInbox, apiRequest, page }) => {
    const raw = [
      "From: Sender <sender@example.com>",
      "To: kontakt@b2b.mileszko.pl",
      "Subject: Direction filter message",
      "Message-ID: <direction-filter@mail.example.com>",
      "Date: Thu, 11 Dec 2026 10:00:00 +0000",
      "Content-Type: text/plain; charset=utf-8",
      "",
      "Direction filter body.",
    ].join("\r\n");
    const injection = await apiRequest.post(
      `${API_ORIGIN}/__test__/inbound-email`,
      {
        data: {
          key: "inbound/direction-filter.eml",
          raw,
        },
      },
    );

    expect(injection.status())
      .toBe(200);

    await adminInbox.goto();
    await adminInbox.openMessage(/Direction filter message/);
    await expect(adminInbox.body)
      .toHaveText("Direction filter body.");
    await adminInbox.sendReply("Reply for direction filter.");
    await expect(adminInbox.actionStatus)
      .toHaveText("Odpowiedź została wysłana.");
    await expect(adminInbox.messageSubjects)
      .toHaveText(["Direction filter message"]);
    await expect(page.getByTestId("thread-count-badge"))
      .toHaveText("2 wiad.");
    await expect(page.getByTestId("thread-message"))
      .toHaveCount(2);
    await expect(adminInbox.body.nth(1))
      .toHaveText("Reply for direction filter.");
    await expect(adminInbox.directionOption("Wszystkie"))
      .toBeChecked();

    await adminInbox.selectDirection("Odebrane");
    await expect(adminInbox.messageSubjects)
      .toHaveText(["Direction filter message"]);
    await expect(page)
      .toHaveURL(/[?&]direction=inbound/u);

    await adminInbox.selectDirection("Wysłane");
    await expect(adminInbox.messageSubjects)
      .toHaveText(["Re: Direction filter message"]);
    await expect(page)
      .toHaveURL(/[?&]direction=outbound/u);

    await page.reload();
    await expect(adminInbox.messageSubjects)
      .toHaveText(["Re: Direction filter message"]);
    await expect(adminInbox.directionOption("Wysłane"))
      .toBeChecked();

    await adminInbox.selectDirection("Wszystkie");
    await expect(adminInbox.messageSubjects)
      .toHaveText(["Direction filter message"]);
    await expect(page.getByTestId("thread-count-badge"))
      .toHaveText("2 wiad.");
    await expect(page)
      .not.toHaveURL(/[?&]direction=/u);

    const searchInput = page.getByLabel("Szukaj wątków");

    await searchInput.fill("direction");
    await expect(adminInbox.messageSubjects)
      .toHaveText(["Direction filter message"]);
    await searchInput.fill("no-match-xyz");
    await expect(adminInbox.listStatus)
      .toHaveText("Brak wątków pasujących do wyszukiwania.");
    await page.getByRole("button", { name: "Wyczyść wyszukiwanie" })
      .click();
    await expect(adminInbox.messageSubjects)
      .toHaveText(["Direction filter message"]);
  },
);

test(
  "opens a deep-linked message from the URL",
  async ({ adminInbox, page }) => {
    await mockAdminInbox(page);
    await adminInbox.goto("?message=m-race-2");

    await expect(adminInbox.body)
      .toHaveText("Second body");
    await expect(adminInbox.messageButton(/Second race message/))
      .toHaveAttribute("aria-current", "true");

    await adminInbox.openMessage(/First race message/);

    await expect(adminInbox.body)
      .toHaveText("First body");
    await expect(page)
      .toHaveURL(/[?&]message=m-race-1/u);
  },
);

test(
  "preserves a deep link through the login round trip",
  async ({ adminInbox, apiRequest, page }) => {
    const raw = [
      "From: Sender <sender@example.com>",
      "To: kontakt@b2b.mileszko.pl",
      "Subject: Deep link message",
      "Message-ID: <deep-link@mail.example.com>",
      "Date: Thu, 11 Dec 2026 10:00:00 +0000",
      "Content-Type: text/plain; charset=utf-8",
      "",
      "Deep link body.",
    ].join("\r\n");
    const injection = await apiRequest.post(
      `${API_ORIGIN}/__test__/inbound-email`,
      {
        data: {
          key: "inbound/deep-link.eml",
          raw,
        },
      },
    );

    expect(injection.status())
      .toBe(200);

    await adminInbox.goto("?message=deep-link@mail.example.com");

    await expect(adminInbox.body)
      .toHaveText("Deep link body.");
    await expect(page)
      .toHaveURL(/[?&]message=deep-link(?:%40|@)mail\.example\.com/u);
  },
);

test(
  "shows the localized error for a missing deep-linked message",
  async ({ adminInbox, expectedConsoleErrors }) => {
    expectedConsoleErrors.push(
      /Failed to load resource: the server responded with a status of 404/,
    );

    await adminInbox.goto("?message=missing-message");

    await expect(adminInbox.detailStatus)
      .toHaveText("Nie znaleziono wiadomości.");
  },
);

test(
  "unsafe attachment URLs render as text",
  async ({ adminInbox, page }) => {
    await mockAdminInbox(
      page,
      {
        detailBody: () => ({
          attachments: [
            {
              filename: "evil.txt",
              id: "a1",
              url: "javascript:alert(1)",
            },
            {
              filename: "plain.txt",
              id: "a2",
              url: "ftp://example.com/x",
            },
          ],
          message: {
            Direction: "inbound",
            From: "first@example.com",
            MessageId: "m-race-1",
            ReceivedAt: "2026-12-09T10:00:00.000Z",
            ReplyTo: "first@example.com",
            Source: "contact-form",
            Subject: "First race message",
            Text: "First body",
            To: "kontakt@b2b.mileszko.pl",
          },
        }),
      },
    );
    await adminInbox.goto();
    await adminInbox.openMessage(/First race message/);

    await expect(adminInbox.attachments)
      .toContainText("evil.txt");
    await expect(adminInbox.attachments)
      .toContainText("plain.txt");
    await expect(adminInbox.attachments.getByRole("link"))
      .toHaveCount(0);
  },
);

test(
  "an empty reply asks for text and does not send",
  async ({ adminInbox, page }) => {
    let replyPosts = 0;

    await mockAdminInbox(
      page,
      {
        onRequest: (request) => {
          const isReply = request.method() === "POST" &&
            request.url()
              .includes("/reply");

          if (isReply) {
            replyPosts += 1;
          }
        },
      },
    );
    await adminInbox.goto();
    await adminInbox.openMessage(/First race message/);
    await adminInbox.sendReply(" ".repeat(3));

    await expect(adminInbox.detailRegion.getByText(
      "Wpisz treść odpowiedzi.",
    ))
      .toBeVisible();
    expect(replyPosts)
      .toBe(0);
  },
);

test(
  "cancelling delete leaves the message in place",
  async ({ adminInbox, page }) => {
    let deleteRequests = 0;

    await mockAdminInbox(
      page,
      {
        onRequest: (request) => {
          if (request.method() === "DELETE") {
            deleteRequests += 1;
          }
        },
      },
    );
    await adminInbox.goto();
    await adminInbox.openMessage(/First race message/);
    await expect(adminInbox.body)
      .toHaveText("First body");
    await adminInbox.cancelDeleteSelectedMessage();

    await expect(adminInbox.body)
      .toBeVisible();
    await expect(adminInbox.body)
      .toHaveText("First body");
    expect(deleteRequests)
      .toBe(0);
  },
);

test(
  "Escape cancels delete and restores focus to the delete button",
  async ({ adminInbox, page }) => {
    let deleteRequests = 0;

    await mockAdminInbox(
      page,
      {
        onRequest: (request) => {
          if (request.method() === "DELETE") {
            deleteRequests += 1;
          }
        },
      },
    );
    await adminInbox.goto();
    await adminInbox.openMessage(/First race message/);
    await expect(adminInbox.body)
      .toHaveText("First body");
    await adminInbox.deleteButton.click();
    await expect(adminInbox.deleteDialog)
      .toBeVisible();
    await page.keyboard.press("Escape");
    await expect(adminInbox.deleteDialog)
      .toBeHidden();
    await expect(adminInbox.body)
      .toHaveText("First body");
    await expect(adminInbox.deleteButton)
      .toBeFocused();
    expect(deleteRequests)
      .toBe(0);
  },
);

test(
  "a reply stays disabled while it is sending",
  async ({ adminInbox, page }) => {
    const replyRelease = Promise.withResolvers<undefined>();

    await mockAdminInbox(
      page,
      { replyRelease: replyRelease.promise },
    );
    await adminInbox.goto();
    await adminInbox.openMessage(/First race message/);
    await adminInbox.sendReply("Dziękuję za wiadomość.");

    await expect(adminInbox.actionStatus)
      .toHaveText("Wysyłanie…");
    await expect(adminInbox.sendReplyButton)
      .toBeDisabled();

    replyRelease.resolve(undefined);

    await expect(adminInbox.actionStatus)
      .toHaveText("Odpowiedź została wysłana.");
    await expect(adminInbox.replyText)
      .toHaveValue("");
  },
);

test(
  "an unreadable API error uses the generic failure message",
  async ({ adminInbox, expectedConsoleErrors, page }) => {
    expectedConsoleErrors.push(
      /Failed to load resource: the server responded with a status of 400/,
    );

    await mockAdminInbox(
      page,
      {
        messagesBody: { unexpected: true },
        messagesStatus: 400,
      },
    );
    await adminInbox.goto();

    await expect(adminInbox.listStatus)
      .toHaveText("Operacja nie powiodła się.");
  },
);

test(
  "an unsafe resume URL stays off the dossier",
  async ({ adminInbox, page }) => {
    await mockAdminInbox(
      page,
      {
        detailBody: messageId => ({
          attachments: [],
          message: {
            Direction: "inbound",
            From: "anna@example.com",
            MessageId: messageId,
            Metadata: {
              configuration: {
                contextItems: [],
                lineItems: [],
                moduleTitle: "Aplikacja MVP",
                resumeUrl: messageId === "m-race-1" ?
                  " ".repeat(3) :
                  "not a url",
                totalLabel: "63 500 zł",
              },
            },
            ReceivedAt: "2026-12-09T10:00:00.000Z",
            Subject: messageId === "m-race-1" ?
              "First race message" :
              "Second race message",
            Text: "Proszę o wycenę.",
            To: "kontakt@b2b.mileszko.pl",
          },
        }),
      },
    );
    await adminInbox.goto();
    await adminInbox.openMessage(/First race message/);
    await expect(adminInbox.metadata)
      .toContainText("First race message");
    await expect(adminInbox.configurationDossier)
      .toBeVisible();
    await expect(adminInbox.configurationDossier.getByRole("link"))
      .toHaveCount(0);

    await adminInbox.openMessage(/Second race message/);
    await expect(adminInbox.metadata)
      .toContainText("Second race message");
    await expect(adminInbox.configurationDossier)
      .toBeVisible();
    await expect(adminInbox.configurationDossier.getByRole("link"))
      .toHaveCount(0);
  },
);
