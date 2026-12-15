import { useQuery } from "@tanstack/react-query";

import { publicEnv } from "../../../config/publicEnv";
import { readLoginConfig } from "../readLoginConfig";

const loginConfigQueryKey = [
  "admin",
  "loginConfig",
] as const;

const useLoginConfigQuery = () => useQuery({
  queryFn: ({ signal }) => readLoginConfig(
    publicEnv.apiBase,
    fetch,
    signal,
  ),
  queryKey: loginConfigQueryKey,
  staleTime: Infinity,
});

export { loginConfigQueryKey, useLoginConfigQuery };
