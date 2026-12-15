import {
  VALIDATION_ERROR_PREFIX,
} from "@mileszko-landing-page/website-contract";
import { type ZodType } from "zod";

const DEFAULT_VALIDATION_ERROR_CODE = "INVALID_INPUT";

interface ValidationMeta {
  [key: string]: unknown
  details?: Record<string, unknown>
  errorCode?: string
}

class ValidationError extends Error {
  constructor(
    public readonly code: string,
    public readonly detailMessage: string,
    public readonly details?: Record<string, unknown>,
    requestId?: string,
  ) {
    super(`${VALIDATION_ERROR_PREFIX}${JSON.stringify({
      code,
      message: detailMessage,
      ...(details && { details }),
      ...(requestId && { requestId }),
    })}`);
  }

  withRequestId(requestId?: string): ValidationError {
    return new ValidationError(
      this.code,
      this.detailMessage,
      this.details,
      requestId,
    );
  }
}

const getFieldMeta = (
  schema: ZodType,
  field: string,
): undefined | ValidationMeta =>
  (schema as { shape?: Record<string, ZodType> }).shape?.[field]?.meta();

const parseOrThrow = <T>(
  schema: ZodType<T>,
  input: unknown,
): T => {
  const result = schema.safeParse(input);

  if (result.success) {
    return result.data;
  }

  const [issue] = result.error.issues;
  const field = String(issue.path[0] ?? "");
  const meta = getFieldMeta(schema, field);
  const code = typeof meta?.errorCode === "string" ?
    meta.errorCode :
    DEFAULT_VALIDATION_ERROR_CODE;

  throw new ValidationError(
    code,
    issue.message,
    meta?.details,
  );
};

export {
  parseOrThrow,
  ValidationError,
  type ValidationMeta,
};
