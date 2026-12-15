import {
  adminLoginConfigResponseSchema,
} from "@mileszko-landing-page/admin-contract";
import { type z } from "zod";

import { buildApiUrl } from "../../config/buildApiUrl";

type LoginConfig = z.output<typeof adminLoginConfigResponseSchema>;

class LoginConfigError extends Error {
  constructor() {
    super("Login configuration request failed.");
    this.name = "LoginConfigError";
  }
}

const readLoginConfig = async (
  apiBase: string,
  fetchFn: typeof fetch = fetch,
  signal?: AbortSignal,
): Promise<LoginConfig> => {
  const response = await fetchFn(
    buildApiUrl(
      apiBase,
      "config",
    ),
    { signal },
  );

  if (!response.ok) {
    throw new LoginConfigError();
  }

  return adminLoginConfigResponseSchema.parse(await response.json());
};

export { type LoginConfig, LoginConfigError, readLoginConfig };
