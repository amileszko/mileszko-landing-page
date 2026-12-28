import { describe, expect, it } from "vitest";

import {
  extractParticipantEmail,
  filterThreads,
  findThreadForMessage,
  getThreadParticipant,
  groupMessagesIntoThreads,
  type MessageSummary,
  normalizeThreadSubject,
} from "./messageThreads";

const buildMessage = (
  overrides: Partial<MessageSummary> & Pick<MessageSummary, "MessageId">,
): MessageSummary => ({
  Direction: "inbound",
  From: "client@example.com",
  ReceivedAt: "2026-12-23T10:00:00.000Z",
  Subject: "Zapytanie o MVP",
  ...overrides,
});

describe(
  "messageThreads",
  () => {
    it(
      "normalizes reply and forward prefixes case-insensitively",
      () => {
        expect(normalizeThreadSubject("Re: Odp: Fwd:   Wycena  MVP "))
          .toBe("Wycena MVP");
        expect(normalizeThreadSubject("  "))
          .toBe("");
      },
    );

    it(
      "extracts participant email from display-name and plain headers",
      () => {
        expect(extractParticipantEmail("\"Jan Kowalski\" <Jan@Example.COM>"))
          .toBe("jan@example.com");
        expect(extractParticipantEmail("client@example.com"))
          .toBe("client@example.com");
        expect(extractParticipantEmail(undefined))
          .toBe("");
      },
    );

    it(
      "resolves counterparty for outbound replies using To when present",
      () => {
        const outbound = buildMessage({
          Direction: "outbound",
          From: "\"Amadeusz\" <amadeusz@b2b.mileszko.pl>",
          MessageId: "out-1",
          To: "buyer@example.com",
        });

        expect(getThreadParticipant(outbound))
          .toBe("buyer@example.com");
      },
    );

    it(
      "groups inbound inquiry and outbound replies via ThreadId, InReplyTo, and legacy subject fallback",
      () => {
        const messages: MessageSummary[] = [
          buildMessage({
            Direction: "outbound",
            From: "\"Amadeusz\" <amadeusz@b2b.mileszko.pl>",
            InReplyTo: "in-1",
            MessageId: "out-1",
            ReceivedAt: "2026-12-23T11:00:00.000Z",
            Subject: "Re: Zapytanie o MVP",
            ThreadId: "in-1",
            To: "client@example.com",
          }),
          buildMessage({
            Direction: "inbound",
            From: "client@example.com",
            MessageId: "in-1",
            ReceivedAt: "2026-12-23T10:00:00.000Z",
            Source: "contact-form",
            Subject: "Zapytanie o MVP",
          }),
          buildMessage({
            Direction: "outbound",
            From: "\"Amadeusz\" <amadeusz@b2b.mileszko.pl>",
            MessageId: "legacy-out",
            ReceivedAt: "2026-12-22T09:30:00.000Z",
            Subject: "Re: Legacy test",
            To: "legacy@example.com",
          }),
          buildMessage({
            Direction: "inbound",
            From: "legacy@example.com",
            MessageId: "legacy-in",
            ReceivedAt: "2026-12-22T09:00:00.000Z",
            Subject: "Legacy test",
          }),
        ];
        const threads = groupMessagesIntoThreads(messages);

        expect(threads)
          .toHaveLength(2);
        expect(threads[0])
          .toMatchObject({
            hasInbound: true,
            hasOutbound: true,
            id: "in-1",
            isContactForm: true,
            latestInboundId: "in-1",
            latestReceivedAt: "2026-12-23T11:00:00.000Z",
            messageIds: [
              "in-1",
              "out-1",
            ],
            participant: "client@example.com",
            primaryMessageId: "in-1",
            subject: "Zapytanie o MVP",
          });
        expect(threads[1].messageIds)
          .toEqual([
            "legacy-in",
            "legacy-out",
          ]);
        expect(findThreadForMessage(threads, "out-1")?.id)
          .toBe("in-1");
        expect(findThreadForMessage(threads, undefined))
          .toBeUndefined();
      },
    );

    it(
      "keeps standalone outbound subjects intact and filters threads by query",
      () => {
        const threads = groupMessagesIntoThreads([
          buildMessage({
            Direction: "outbound",
            From: "\"Amadeusz\" <amadeusz@b2b.mileszko.pl>",
            MessageId: "out-only",
            ReceivedAt: "2026-12-23T12:00:00.000Z",
            Subject: "Re: Audyt AWS",
            To: "cto@acme.pl",
          }),
          buildMessage({
            Direction: "inbound",
            From: "founder@startup.io",
            MessageId: "in-other",
            Quarantined: true,
            ReceivedAt: "2026-12-23T08:00:00.000Z",
            Subject: "Wdrożenie AI",
          }),
        ]);

        expect(threads[0].subject)
          .toBe("Re: Audyt AWS");
        expect(threads[0].primaryMessageId)
          .toBe("out-only");
        expect(threads[1].hasQuarantined)
          .toBe(true);
        expect(filterThreads(threads, "  "))
          .toHaveLength(2);
        expect(filterThreads(threads, "cto@acme"))
          .toHaveLength(1);
        expect(filterThreads(threads, "wdrożenie"))
          .toHaveLength(1);
        expect(filterThreads(threads, "nonexistent"))
          .toHaveLength(0);
      },
    );

    it(
      "returns an empty list for empty input",
      () => {
        expect(groupMessagesIntoThreads([]))
          .toEqual([]);
      },
    );

    it(
      "handles ties, shared ThreadId across multiple replies, missing To, and empty subjects",
      () => {
        const outboundWithoutTo = buildMessage({
          Direction: "outbound",
          From: "amadeusz@b2b.mileszko.pl",
          MessageId: "out-no-to",
          ReceivedAt: "2026-12-23T10:00:00.000Z",
          Subject: "",
        });

        expect(getThreadParticipant(outboundWithoutTo))
          .toBe("amadeusz@b2b.mileszko.pl");

        const threads = groupMessagesIntoThreads([
          buildMessage({
            Direction: "outbound",
            From: "amadeusz@b2b.mileszko.pl",
            MessageId: "m-2",
            ReceivedAt: "2026-12-23T10:00:00.000Z",
            Subject: "Re: Wspólny wątek",
            ThreadId: "shared-thread",
            To: "alpha@example.com",
          }),
          buildMessage({
            Direction: "inbound",
            From: "alpha@example.com",
            MessageId: "m-1",
            ReceivedAt: "2026-12-23T10:00:00.000Z",
            Subject: "Wspólny wątek",
            ThreadId: "shared-thread",
          }),
          buildMessage({
            Direction: "inbound",
            From: "beta@example.com",
            MessageId: "b-1",
            ReceivedAt: "2026-12-23T10:00:00.000Z",
            Subject: "",
          }),
          buildMessage({
            Direction: "inbound",
            From: "beta@example.com",
            MessageId: "a-1",
            ReceivedAt: "2026-12-23T10:00:00.000Z",
            Subject: "",
          }),
        ]);

        expect(threads.map(thread => thread.id))
          .toEqual([
            "a-1",
            "b-1",
            "m-1",
          ]);
        expect(threads[2].messageIds)
          .toEqual([
            "m-1",
            "m-2",
          ]);
        expect(filterThreads(threads, "alpha@example"))
          .toHaveLength(1);
        expect(filterThreads(threads, "wspólny"))
          .toHaveLength(1);
        expect(filterThreads(threads, "amadeusz@b2b"))
          .toHaveLength(1);
      },
    );
  },
);
