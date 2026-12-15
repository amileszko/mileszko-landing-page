import {
  adminErrorResponseSchema,
} from "@mileszko-landing-page/admin-contract";

import i18next from "../../../i18n/config";

type ErrorTranslator = (
  key: string,
  values?: Record<string, number | string>,
) => string;

type HasTranslation = (key: string) => boolean;

const resolveAdminErrorMessage = async (
  response: Response,
  translate: ErrorTranslator,
  hasTranslation: HasTranslation = key => i18next.exists(key),
): Promise<string> => {
  let body: unknown;

  try {
    body = await response.json();
  }
  catch {
    return translate("common:operationFailed");
  }

  const parsed = adminErrorResponseSchema.safeParse(body);

  if (!parsed.success) {
    return translate("common:operationFailed");
  }

  const key = `errors:${parsed.data.code}`;

  return hasTranslation(key) ?
    translate(
      key,
      parsed.data.details ?? {},
    ) :
    translate("common:operationFailed");
};

export {
  type ErrorTranslator,
  type HasTranslation,
  resolveAdminErrorMessage,
};
