import {
  adminMessageListResponseSchema,
} from "@mileszko-landing-page/admin-contract";
import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";

import { createRecordingAdminApiClient } from "./createRecordingAdminApiClient";
import { inboxQueryKeys } from "./queryKeys";
import {
  createMessagesQueryOptions,
  flattenUniqueMessages,
} from "./useMessagesQuery";

describe(
  "createMessagesQueryOptions",
  () => {
    it(
      "requests the first page, forwards the abort signal, and reads the next cursor",
      async () => {
        const { client, requests } = createRecordingAdminApiClient({
          messages: [],
          nextCursor: "cursor-1",
        });
        const signal = new AbortController().signal;
        const options = createMessagesQueryOptions(client);
        const queryFn = options.queryFn;

        if (typeof queryFn !== "function") {
          throw new TypeError("Expected a query function.");
        }

        await queryFn(Object.assign(
          {
            client: new QueryClient(),
            meta: undefined,
            pageParam: undefined,
            queryKey: options.queryKey,
            signal,
          },
          { direction: "forward" as const },
        ));
        expect(options.queryKey)
          .toEqual(inboxQueryKeys.list());
        expect(options.initialPageParam)
          .toBeUndefined();
        expect(options.getNextPageParam({
          messages: [],
          nextCursor: "cursor-1",
        }, [], undefined, [undefined]))
          .toBe("cursor-1");
        expect(requests)
          .toEqual([
            {
              body: undefined,
              messageId: undefined,
              method: "GET",
              route: "messages",
              schema: adminMessageListResponseSchema,
              signal,
            },
          ]);
      },
    );

    it(
      "requests the next page with the direction and cursor query parameters",
      async () => {
        const { client, requests } = createRecordingAdminApiClient();
        const signal = new AbortController().signal;
        const options = createMessagesQueryOptions(client, "inbound");
        const queryFn = options.queryFn;

        if (typeof queryFn !== "function") {
          throw new TypeError("Expected a query function.");
        }

        await queryFn(Object.assign(
          {
            client: new QueryClient(),
            meta: undefined,
            pageParam: "cursor-1",
            queryKey: options.queryKey,
            signal,
          },
          { direction: "forward" as const },
        ));
        expect(options.queryKey)
          .toEqual(inboxQueryKeys.list("inbound"));
        expect(requests)
          .toEqual([
            {
              body: undefined,
              messageId: undefined,
              method: "GET",
              route: "messages",
              schema: adminMessageListResponseSchema,
              searchParams: {
                cursor: "cursor-1",
                direction: "inbound",
              },
              signal,
            },
          ]);
      },
    );

    it(
      "requests only the selected direction on the first page",
      async () => {
        const { client, requests } = createRecordingAdminApiClient();
        const signal = new AbortController().signal;
        const options = createMessagesQueryOptions(client, "outbound");
        const queryFn = options.queryFn;

        if (typeof queryFn !== "function") {
          throw new TypeError("Expected a query function.");
        }

        await queryFn(Object.assign(
          {
            client: new QueryClient(),
            meta: undefined,
            pageParam: undefined,
            queryKey: options.queryKey,
            signal,
          },
          { direction: "forward" as const },
        ));
        expect(requests)
          .toEqual([
            {
              body: undefined,
              messageId: undefined,
              method: "GET",
              route: "messages",
              schema: adminMessageListResponseSchema,
              searchParams: { direction: "outbound" },
              signal,
            },
          ]);
      },
    );
  },
);

const messagePage = (
  messages: {
    MessageId: string
    Subject: string
  }[],
) => adminMessageListResponseSchema.parse({
  messages: messages.map(message => ({
    Direction: "inbound",
    From: "sender@example.com",
    MessageId: message.MessageId,
    ReceivedAt: "2026-12-09T10:00:00.000Z",
    Subject: message.Subject,
  })),
});

describe(
  "flattenUniqueMessages",
  () => {
    it(
      "deduplicates messages across pages and keeps first-seen order",
      () => {
        const messages = flattenUniqueMessages([
          messagePage([
            { MessageId: "a", Subject: "First A" },
            { MessageId: "b", Subject: "First B" },
          ]),
          messagePage([
            { MessageId: "b", Subject: "Second B" },
            { MessageId: "c", Subject: "First C" },
          ]),
        ]);

        expect(messages.map(message => message.MessageId))
          .toEqual([
            "a",
            "b",
            "c",
          ]);
        expect(messages[1]?.Subject)
          .toBe("First B");
      },
    );
  },
);
