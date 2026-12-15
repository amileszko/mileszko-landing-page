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
import { createDeleteMessageMutationOptions } from "./useDeleteMessageMutation";

describe(
  "createDeleteMessageMutationOptions",
  () => {
    it(
      "deletes the message, drops its detail, and reloads the list",
      async () => {
        const { client, requests } = createRecordingAdminApiClient();
        const queryClient = new QueryClient();
        const messageId = "message-1";
        const detailKey = inboxQueryKeys.detail(messageId);
        const listKey = inboxQueryKeys.list();

        queryClient.setQueryData(
          detailKey,
          {
            attachments: [],
            message: { MessageId: messageId },
          },
        );
        queryClient.setQueryData(
          listKey,
          { messages: [] },
        );

        const options = createDeleteMessageMutationOptions(client);
        const mutationFn = options.mutationFn;

        if (!mutationFn) {
          throw new Error("Expected a mutation function.");
        }

        const context = { client: queryClient } as MutationFunctionContext;

        await mutationFn(
          { messageId },
          context,
        );
        await options.onSuccess?.(
          {},
          { messageId },
          undefined,
          context,
        );
        expect(requests)
          .toEqual([
            {
              body: undefined,
              messageId,
              method: "DELETE",
              route: "message",
              schema: adminMutationResponseSchema,
              signal: undefined,
            },
          ]);
        expect(queryClient.getQueryCache()
          .find({ queryKey: detailKey }))
          .toBeUndefined();
        expect(queryClient.getQueryState(listKey)?.isInvalidated)
          .toBe(true);
      },
    );
  },
);
