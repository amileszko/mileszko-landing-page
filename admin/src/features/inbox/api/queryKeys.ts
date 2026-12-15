import { type DirectionFilter } from "../directionFilter";

const inboxQueryKeys = {
  all: [
    "admin",
    "inbox",
  ] as const,
  detail: (messageId: string) => [
    ...inboxQueryKeys.all,
    "detail",
    messageId,
  ] as const,
  list: (direction: DirectionFilter = "all") => [
    ...inboxQueryKeys.all,
    "list",
    direction,
  ] as const,
  lists: () => [
    ...inboxQueryKeys.all,
    "list",
  ] as const,
};

export { inboxQueryKeys };
