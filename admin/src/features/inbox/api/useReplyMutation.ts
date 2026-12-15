import {
  adminMutationResponseSchema,
} from "@mileszko-landing-page/admin-contract";
import { mutationOptions, useMutation } from "@tanstack/react-query";

import { type AdminApiClient } from "./adminApiClient";
import { inboxQueryKeys } from "./queryKeys";
import { useAdminApiClient } from "./useAdminApiClient";

interface ReplyMutationVariables {
  messageId: string
  text: string
}

const createReplyMutationOptions = (client: AdminApiClient) => mutationOptions({
  mutationFn: ({
    messageId,
    text,
  }: ReplyMutationVariables) => client.request(
    "reply",
    adminMutationResponseSchema,
    {
      body: { text },
      messageId,
      method: "POST",
    },
  ),
  onSuccess: async (
    _data,
    _variables,
    _onMutateResult,
    context,
  ) => {
    await context.client.invalidateQueries({
      queryKey: inboxQueryKeys.lists(),
    });
  },
});

const useReplyMutation = () => {
  const client = useAdminApiClient();

  return useMutation(createReplyMutationOptions(client));
};

export {
  createReplyMutationOptions,
  type ReplyMutationVariables,
  useReplyMutation,
};
