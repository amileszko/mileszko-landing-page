import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { publicEnv } from "../../../config/publicEnv";
import { useAuth } from "../../auth/authContext";
import { createAdminApiClient } from "./adminApiClient";
import { resolveAdminErrorMessage } from "./resolveAdminErrorMessage";

const useAdminApiClient = () => {
  const { handleUnauthorized, state } = useAuth();
  const { t } = useTranslation();
  const translate = useCallback((
    key: string,
    values?: Record<string, number | string>,
  ): string => {
    return values ?
      t(
        key,
        values,
      ) :
      t(key);
  }, [t]);
  const accessToken = state.kind === "authenticated" ?
    state.accessToken :
    undefined;

  const client = useMemo(
    () => {
      if (!accessToken) {
        return;
      }

      return createAdminApiClient({
        accessToken,
        apiBase: publicEnv.apiBase,
        onUnauthorized: handleUnauthorized,
        resolveErrorMessage: response => resolveAdminErrorMessage(
          response,
          translate,
        ),
        translate,
      });
    },
    [
      accessToken,
      handleUnauthorized,
      translate,
    ],
  );

  if (!client) {
    throw new Error("The admin API client requires an authenticated session.");
  }

  return client;
};

export { useAdminApiClient };
