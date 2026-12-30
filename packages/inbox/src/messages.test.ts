import { describe, expect, it } from "vitest";

import { MAX_REPLY_LENGTH } from "./errors";
import {
  adminLoginConfigResponseSchema,
  adminMessageDetailResponseSchema,
  adminMessageListResponseSchema,
  adminMutationResponseSchema,
  adminReplyRequestSchema,
} from "./messages";

const mockedList = {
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

const mockedDetail = {
  attachments: [],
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
};

describe(
  "admin message schemas",
  () => {
    it(
      "parses the mocked inbox list, detail, and login config",
      () => {
        expect(adminMessageListResponseSchema.parse(mockedList))
          .toEqual(mockedList);
        expect(adminMessageListResponseSchema.parse({
          messages: [
            {
              ...mockedList.messages[0],
              AuthVerdict: {
                dkim: "pass",
                spf: "fail",
              },
              Quarantined: true,
            },
          ],
        }).messages[0])
          .toMatchObject({
            AuthVerdict: {
              dkim: "pass",
              spf: "fail",
            },
            Quarantined: true,
          });
        expect(adminLoginConfigResponseSchema.parse({
          clientId: "race-client",
          cognitoDomain: "http://127.0.0.1:4175/__test__/oauth",
          maxReplyLength: 20_000,
          redirectUri: "http://127.0.0.1:4174/",
        }).clientId)
          .toBe("race-client");
      },
    );

    it(
      "preserves unknown auth verdict mechanisms",
      () => {
        const parsed = adminMessageListResponseSchema.parse({
          messages: [
            {
              ...mockedList.messages[0],
              AuthVerdict: {
                arc: "pass",
                dkim: "pass",
              },
            },
          ],
        });

        expect(parsed.messages[0]?.AuthVerdict)
          .toEqual({
            arc: "pass",
            dkim: "pass",
          });
      },
    );

    it(
      "strips record fields the inbox does not render",
      () => {
        expect(adminMessageDetailResponseSchema.parse(mockedDetail).message)
          .toEqual({
            Direction: "inbound",
            From: "first@example.com",
            MessageId: "m-race-1",
            ReceivedAt: "2026-12-09T10:00:00.000Z",
            Subject: "First race message",
            Text: "First body",
            To: "kontakt@b2b.mileszko.pl",
          });
      },
    );

    it(
      "parses an unsafe attachment URL as text",
      () => {
        const detail = adminMessageDetailResponseSchema.parse({
          attachments: [
            {
              filename: "evil.txt",
              id: "a1",
              url: "javascript:alert(1)",
            },
          ],
          message: mockedDetail.message,
        });

        expect(detail.attachments)
          .toEqual([
            {
              filename: "evil.txt",
              id: "a1",
              url: "javascript:alert(1)",
            },
          ]);
      },
    );

    it(
      "preserves referralSource in metadata and legacy fields",
      () => {
        const withMetadata = adminMessageDetailResponseSchema.parse({
          attachments: [],
          message: {
            ...mockedDetail.message,
            Metadata: {
              cooperation: "MVP_APP",
              referralSource: "AI_ASSISTANT",
            },
          },
        });

        expect(withMetadata.message.Metadata)
          .toEqual({
            cooperation: "MVP_APP",
            referralSource: "AI_ASSISTANT",
          });

        const withLegacy = adminMessageDetailResponseSchema.parse({
          attachments: [],
          message: {
            ...mockedDetail.message,
            ReferralSource: "LINKEDIN",
          },
        });

        expect(withLegacy.message.ReferralSource)
          .toBe("LINKEDIN");
      },
    );

    it(
      "drops a malformed configuration instead of rejecting the message",
      () => {
        const detail = adminMessageDetailResponseSchema.parse({
          attachments: [],
          message: {
            ...mockedDetail.message,
            Metadata: {
              configuration: "broken",
              cooperation: "MVP_APP",
            },
          },
        });

        expect(detail.message.Metadata)
          .toEqual({ cooperation: "MVP_APP" });
      },
    );

    it(
      "rejects an unknown direction",
      () => {
        expect(adminMessageListResponseSchema.safeParse({
          messages: [
            {
              ...mockedList.messages[0],
              Direction: "sideways",
            },
          ],
        }).success)
          .toBe(false);
      },
    );

    it(
      "trims a reply and rejects blank or oversized text",
      () => {
        expect(adminReplyRequestSchema.parse({ text: "  hello  " }))
          .toEqual({ text: "hello" });
        expect(adminReplyRequestSchema.safeParse({ text: " ".repeat(3) }).success)
          .toBe(false);
        expect(adminReplyRequestSchema.safeParse({
          text: "a".repeat(MAX_REPLY_LENGTH + 1),
        }).success)
          .toBe(false);
        expect(adminReplyRequestSchema.safeParse({
          text: "a".repeat(MAX_REPLY_LENGTH),
        }).success)
          .toBe(true);
      },
    );

    it(
      "keeps a success body it does not interpret",
      () => {
        expect(adminMutationResponseSchema.parse({ ok: true }))
          .toEqual({ ok: true });
      },
    );
  },
);
