import {
  adminMessageDetailResponseSchema,
} from "@mileszko-landing-page/admin-contract";
import { queryOptions, useQuery } from "@tanstack/react-query";

import { type AdminApiClient } from "./adminApiClient";
import { inboxQueryKeys } from "./queryKeys";
import { useAdminApiClient } from "./useAdminApiClient";

const unselectedMessageId = "unselected";

const createMessageDetailQueryOptions = (
  client: AdminApiClient,
  messageId: string | undefined,
) => queryOptions({
  enabled: messageId !== undefined,
  gcTime: 0,
  queryFn: ({ signal }) => {
    if (messageId === undefined) {
      throw new Error("Message detail requires a message id.");
    }

    return client.request(
      "message",
      adminMessageDetailResponseSchema,
      {
        messageId,
        method: "GET",
        signal,
      },
    );
  },
  queryKey: inboxQueryKeys.detail(messageId ?? unselectedMessageId),
});

const useMessageDetailQuery = (messageId: string | undefined) => {
  const client = useAdminApiClient();

  return useQuery(createMessageDetailQueryOptions(
    client,
    messageId,
  ));
};

export { createMessageDetailQueryOptions, useMessageDetailQuery };
