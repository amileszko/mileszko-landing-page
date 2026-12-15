import {
  adminMutationResponseSchema,
} from "@mileszko-landing-page/admin-contract";
import {
  type MutationFunctionContext,
  QueryClient,
} from "@tanstack/react-query";
import { describe, expect, it } from "vitest";

import { createRecordingAdminApiClient } from "./createRecordingAdminApiClient";
import { inboxQueryKeys } from "./queryKeys";
import { createReplyMutationOptions } from "./useReplyMutation";

describe(
  "createReplyMutationOptions",
  () => {
    it(
      "posts the reply text and reloads the list",
      async () => {
        const { client, requests } = createRecordingAdminApiClient();
        const queryClient = new QueryClient();
        const listKey = inboxQueryKeys.list();

        queryClient.setQueryData(
          listKey,
          { messages: [] },
        );

        const options = createReplyMutationOptions(client);
        const mutationFn = options.mutationFn;

        if (!mutationFn) {
          throw new Error("Expected a mutation function.");
        }

        const context = { client: queryClient } as MutationFunctionContext;

        await mutationFn(
          {
            messageId: "message-1",
            text: "Dziękuję",
          },
          context,
        );
        await options.onSuccess?.(
          {},
          {
            messageId: "message-1",
            text: "Dziękuję",
          },
          undefined,
          context,
        );
        expect(requests)
          .toEqual([
            {
              body: { text: "Dziękuję" },
              messageId: "message-1",
              method: "POST",
              route: "reply",
              schema: adminMutationResponseSchema,
              signal: undefined,
            },
          ]);
        expect(queryClient.getQueryState(listKey)?.isInvalidated)
          .toBe(true);
      },
    );
  },
);
