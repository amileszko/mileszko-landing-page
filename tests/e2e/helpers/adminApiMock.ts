import {
  ADMIN_CONFIG_PATH,
  ADMIN_MESSAGES_PATH,
} from "@mileszko-landing-page/admin-contract";
import { type Page, type Request } from "@playwright/test";

import { ADMIN_ORIGIN } from "../pages/adminInboxPage";
import { API_ORIGIN } from "./apiOrigin";

const ADMIN_API = `${API_ORIGIN}/admin`;

const corsHeaders = {
  "access-control-allow-headers": "authorization,content-type",
  "access-control-allow-methods": "GET,POST,DELETE,OPTIONS",
  "access-control-allow-origin": ADMIN_ORIGIN,
};

interface AdminInboxMockOptions {
  configStatus?: number
  detailBody?: (messageId: string) => unknown
  detailStatus?: number
  firstDetailRelease?: Promise<void>
  firstDetailStarted?: () => void
  messagesBody?: unknown
  messagesRelease?: Promise<void>
  messagesStarted?: () => void
  messagesStatus?: number
  onRequest?: (request: Request) => void
  replyRelease?: Promise<void>
}

const messageIdFromUrl = (url: URL): string | undefined => {
  const segments = url.pathname.split("/");
  const messagesIndex = segments.lastIndexOf("messages");
  const messageId = segments[messagesIndex + 1];

  return messageId ? decodeURIComponent(messageId) : undefined;
};

const defaultDetail = (isFirst: boolean) => ({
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
});

const defaultMessages = {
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
};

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

      options.onRequest?.(request);

      const url = new URL(request.url());

      if (url.pathname === ADMIN_CONFIG_PATH) {
        await route.fulfill({
          body: JSON.stringify({
            clientId: "race-client",
            cognitoDomain: `${API_ORIGIN}/__test__/oauth`,
            maxReplyLength: 20_000,
            redirectUri: `${ADMIN_ORIGIN}/`,
          }),
          contentType: "application/json",
          headers: corsHeaders,
          status: options.configStatus ?? 200,
        });
        return;
      }

      if (url.pathname === ADMIN_MESSAGES_PATH) {
        options.messagesStarted?.();

        if (options.messagesRelease) {
          await options.messagesRelease;
        }

        try {
          await route.fulfill({
            body: JSON.stringify(options.messagesBody ?? defaultMessages),
            contentType: "application/json",
            headers: corsHeaders,
            status: options.messagesStatus ?? 200,
          });
        }
        catch { /* the page may close while the response is pending */ }

        return;
      }

      const messageId = messageIdFromUrl(url);
      const isFirst = messageId === "m-race-1";

      if (messageId && request.method() === "GET") {
        if (isFirst && options.firstDetailRelease) {
          options.firstDetailStarted?.();
          await options.firstDetailRelease;
        }

        const detail = options.detailBody ?
          options.detailBody(messageId) :
          defaultDetail(isFirst);

        try {
          await route.fulfill({
            body: JSON.stringify(detail),
            contentType: "application/json",
            headers: corsHeaders,
            status: options.detailStatus ?? 200,
          });
        }
        catch { /* the first request is aborted before this response lands */ }

        return;
      }

      try {
        if (
          messageId &&
          request.method() === "POST" &&
          url.pathname.endsWith("/reply") &&
          options.replyRelease
        ) {
          await options.replyRelease;
        }

        await route.fulfill({
          body: JSON.stringify({ ok: true }),
          contentType: "application/json",
          headers: corsHeaders,
          status: 200,
        });
      }
      catch { /* the page may close while the response is pending */ }
    },
  );
};

export { corsHeaders, mockAdminInbox };
