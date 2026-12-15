import { describe, expect, it } from "vitest";

import { buildApiUrl } from "./buildApiUrl";

const apiBase = "https://api.admin.mileszko.pl";

describe(
  "buildApiUrl",
  () => {
    it(
      "encodes the message id the same way as the legacy admin",
      () => {
        const messageId = "inbound/race+42@mail.example.com";

        expect(buildApiUrl(
          apiBase,
          "message",
          messageId,
        ))
          .toBe(`${apiBase}/admin/messages/${encodeURIComponent(messageId)}`);
      },
    );

    it(
      "does not expand replacement patterns in the message id",
      () => {
        expect(buildApiUrl(
          apiBase,
          "reply",
          "$&",
        ))
          .toBe(`${apiBase}/admin/messages/${encodeURIComponent("$&")}/reply`);
      },
    );

    it(
      "normalizes trailing slashes on the API base",
      () => {
        expect(buildApiUrl(
          `${apiBase}///`,
          "messages",
        ))
          .toBe(`${apiBase}/admin/messages`);
      },
    );

    it(
      "keeps the route template when the message id is omitted",
      () => {
        const routeTemplate = "/admin/messages/{messageId}";

        expect(buildApiUrl(
          apiBase,
          "message",
        ))
          .toBe(`${apiBase}${routeTemplate}`);
      },
    );
  },
);
