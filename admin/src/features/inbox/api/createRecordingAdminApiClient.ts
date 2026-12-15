import { type AdminRoute } from "../../../config/buildApiUrl";
import { type AdminApiClient } from "./adminApiClient";

interface RecordedAdminRequest {
  body: unknown
  messageId: string | undefined
  method: "DELETE" | "GET" | "POST" | undefined
  route: AdminRoute
  schema: unknown
  searchParams?: Record<string, string | undefined>
  signal: AbortSignal | undefined
}

const createRecordingAdminApiClient = (result: unknown = {}) => {
  const requests: RecordedAdminRequest[] = [];
  const client = {
    request: (
      route: AdminRoute,
      schema: unknown,
      options?: {
        body?: unknown
        messageId?: string
        method?: "DELETE" | "GET" | "POST"
        searchParams?: Record<string, string | undefined>
        signal?: AbortSignal
      },
    ) => {
      const recorded: RecordedAdminRequest = {
        body: options?.body,
        messageId: options?.messageId,
        method: options?.method,
        route,
        schema,
        signal: options?.signal,
      };

      if (options?.searchParams !== undefined) {
        recorded.searchParams = options.searchParams;
      }

      requests.push(recorded);

      return Promise.resolve(result);
    },
  } as AdminApiClient;

  return {
    client,
    requests,
  };
};

export { createRecordingAdminApiClient, type RecordedAdminRequest };
