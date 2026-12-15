import {
  adminMutationResponseSchema,
} from "@mileszko-landing-page/admin-contract";
import { mutationOptions, useMutation } from "@tanstack/react-query";

import { type AdminApiClient } from "./adminApiClient";
import { inboxQueryKeys } from "./queryKeys";
import { useAdminApiClient } from "./useAdminApiClient";

interface DeleteMessageVariables {
  messageId: string
}

const createDeleteMessageMutationOptions = (
  client: AdminApiClient,
) => mutationOptions({
  mutationFn: ({ messageId }: DeleteMessageVariables) => client.request(
    "message",
    adminMutationResponseSchema,
    {
      messageId,
      method: "DELETE",
    },
  ),
  onSuccess: async (
    _data,
    { messageId },
    _onMutateResult,
    context,
  ) => {
    context.client.removeQueries({
      queryKey: inboxQueryKeys.detail(messageId),
    });
    await context.client.invalidateQueries({
      queryKey: inboxQueryKeys.lists(),
    });
  },
});

const useDeleteMessageMutation = () => {
  const client = useAdminApiClient();

  return useMutation(createDeleteMessageMutationOptions(client));
};

export {
  createDeleteMessageMutationOptions,
  type DeleteMessageVariables,
  useDeleteMessageMutation,
};
