import { type z } from "zod";

import { type AdminRoute, buildApiUrl } from "../../../config/buildApiUrl";
import { type ErrorTranslator } from "./resolveAdminErrorMessage";

interface AdminApiClientDependencies {
  accessToken: string
  apiBase: string
  fetchFn?: typeof fetch
  onUnauthorized: () => Promise<void>
  resolveErrorMessage: (response: Response) => Promise<string>
  translate: ErrorTranslator
}

interface AdminRequestOptions {
  body?: unknown
  messageId?: string
  method?: "DELETE" | "GET" | "POST"
  searchParams?: Record<string, string | undefined>
  signal?: AbortSignal
}

class AdminApiError extends Error {
  readonly status: number;

  constructor(
    message: string,
    status: number,
  ) {
    super(message);
    this.name = "AdminApiError";
    this.status = status;
  }
}

const createAdminApiClient = ({
  accessToken,
  apiBase,
  fetchFn = fetch,
  onUnauthorized,
  resolveErrorMessage,
  translate,
}: AdminApiClientDependencies) => {
  const request = async <TSchema extends z.ZodType>(
    route: AdminRoute,
    schema: TSchema,
    {
      body,
      messageId,
      method = "GET",
      searchParams,
      signal,
    }: AdminRequestOptions = {},
  ): Promise<z.output<TSchema>> => {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${accessToken}`,
    };

    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
    }

    const requestUrl = new URL(buildApiUrl(
      apiBase,
      route,
      messageId,
    ));

    for (const [key, value] of Object.entries(searchParams ?? {})) {
      if (value !== undefined) {
        requestUrl.searchParams.set(key, value);
      }
    }

    const response = await fetchFn(
      requestUrl.href,
      {
        body: body === undefined ? undefined : JSON.stringify(body),
        headers,
        method,
        signal,
      },
    );

    if (response.status === 401) {
      await onUnauthorized();

      throw new AdminApiError(
        translate("auth:sessionExpired"),
        401,
      );
    }

    if (!response.ok) {
      throw new AdminApiError(
        await resolveErrorMessage(response),
        response.status,
      );
    }

    return schema.parse(await response.json());
  };

  return { request };
};

type AdminApiClient = ReturnType<typeof createAdminApiClient>;

export { type AdminApiClient, AdminApiError, createAdminApiClient };
