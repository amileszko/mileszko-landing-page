import { z } from "./zod";

const ADMIN_ERROR_CODES = [
  "INTERNAL_ERROR",
  "INVALID_JSON",
  "INVALID_QUERY",
  "MESSAGE_ID_INVALID",
  "MESSAGE_ID_REQUIRED",
  "MESSAGE_NOT_FOUND",
  "METHOD_NOT_ALLOWED",
  "NO_REPLY_ADDRESS",
  "NOT_FOUND",
  "ONLY_INBOUND_REPLY",
  "REPLY_INVALID",
  "UNAUTHORIZED",
] as const;

type AdminErrorCode = (typeof ADMIN_ERROR_CODES)[number];

const MAX_REPLY_LENGTH = 20_000;

const adminErrorDetailSchema = z.union([
  z.number(),
  z.string(),
]);

const adminErrorResponseSchema = z.object({
  code: z.string(),
  details: z.record(
    z.string(),
    adminErrorDetailSchema,
  )
    .optional(),
  message: z.string()
    .optional(),
  requestId: z.string()
    .optional(),
});

export {
  ADMIN_ERROR_CODES,
  type AdminErrorCode,
  adminErrorResponseSchema,
  MAX_REPLY_LENGTH,
};
