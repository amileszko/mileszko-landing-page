import { z } from "zod";

import { PUBLIC_VALIDATION_ERROR_CODES } from "../constants/contactErrorCodes";

const InvalidInputErrorSchema = z.object({
  code: z.enum(PUBLIC_VALIDATION_ERROR_CODES),
  details: z.record(z.string(), z.unknown())
    .optional(),
  message: z.string(),
  requestId: z.string(),
});

const InternalErrorSchema = z.object({
  code: z.literal("INTERNAL_ERROR"),
  message: z.literal("Internal error."),
  requestId: z.string(),
});

export { InternalErrorSchema, InvalidInputErrorSchema };
