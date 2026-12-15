import {
  adminMessageListResponseSchema,
} from "@mileszko-landing-page/admin-contract";
import {
  type InfiniteData,
  infiniteQueryOptions,
  keepPreviousData,
  useInfiniteQuery,
} from "@tanstack/react-query";
import { type z } from "zod";

import { type DirectionFilter } from "../directionFilter";
import { type AdminApiClient } from "./adminApiClient";
import { inboxQueryKeys } from "./queryKeys";
import { useAdminApiClient } from "./useAdminApiClient";

type MessagesPage = z.output<typeof adminMessageListResponseSchema>;

const flattenUniqueMessages = (
  pages: MessagesPage[],
): MessagesPage["messages"] => {
  const seenMessageIds = new Set<string>();

  return pages.flatMap(page => page.messages)
    .filter((message) => {
      if (seenMessageIds.has(message.MessageId)) {
        return false;
      }

      seenMessageIds.add(message.MessageId);

      return true;
    });
};

const buildMessagesSearchParams = (
  direction: DirectionFilter,
  cursor: string | undefined,
): Record<string, string> | undefined => {
  const searchParams: Record<string, string> = {};

  if (direction !== "all") {
    searchParams.direction = direction;
  }

  if (cursor !== undefined) {
    searchParams.cursor = cursor;
  }

  return Object.keys(searchParams).length === 0 ?
    undefined :
    searchParams;
};

const createMessagesQueryOptions = (
  client: AdminApiClient,
  direction: DirectionFilter = "all",
) =>
  infiniteQueryOptions<
    MessagesPage,
    Error,
    InfiniteData<MessagesPage>,
    ReturnType<typeof inboxQueryKeys.list>,
    string | undefined
  >({
    getNextPageParam: page => page.nextCursor,
    initialPageParam: undefined,
    placeholderData: keepPreviousData,
    queryFn: ({ pageParam, signal }) => client.request(
      "messages",
      adminMessageListResponseSchema,
      {
        method: "GET",
        searchParams: buildMessagesSearchParams(direction, pageParam),
        signal,
      },
    ),
    queryKey: inboxQueryKeys.list(direction),
  });

const useMessagesQuery = (direction: DirectionFilter = "all") => {
  const client = useAdminApiClient();

  return useInfiniteQuery(createMessagesQueryOptions(
    client,
    direction,
  ));
};

export {
  createMessagesQueryOptions,
  flattenUniqueMessages,
  useMessagesQuery,
};
