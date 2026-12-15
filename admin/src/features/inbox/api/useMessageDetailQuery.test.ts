import {
  adminMessageDetailResponseSchema,
} from "@mileszko-landing-page/admin-contract";
import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";

import { createRecordingAdminApiClient } from "./createRecordingAdminApiClient";
import { inboxQueryKeys } from "./queryKeys";
import { createMessageDetailQueryOptions } from "./useMessageDetailQuery";

const messageId = "message-1";

describe(
  "createMessageDetailQueryOptions",
  () => {
    it(
      "requests one message and does not keep the detail cached",
      async () => {
        const { client, requests } = createRecordingAdminApiClient();
        const signal = new AbortController().signal;
        const options = createMessageDetailQueryOptions(
          client,
          messageId,
        );
        const queryFn = options.queryFn;

        if (typeof queryFn !== "function") {
          throw new TypeError("Expected a query function.");
        }

        await queryFn({
          client: new QueryClient(),
          meta: undefined,
          queryKey: options.queryKey,
          signal,
        });
        expect(options.enabled)
          .toBe(true);
        expect(options.gcTime)
          .toBe(0);
        expect(options.queryKey)
          .toEqual(inboxQueryKeys.detail(messageId));
        expect(requests)
          .toEqual([
            {
              body: undefined,
              messageId,
              method: "GET",
              route: "message",
              schema: adminMessageDetailResponseSchema,
              signal,
            },
          ]);
      },
    );

    it(
      "stays disabled until a message is selected",
      () => {
        const { client, requests } = createRecordingAdminApiClient();
        const options = createMessageDetailQueryOptions(
          client,
          undefined,
        );

        expect(options.enabled)
          .toBe(false);
        expect(options.gcTime)
          .toBe(0);
        expect(requests)
          .toEqual([]);
      },
    );
  },
);
