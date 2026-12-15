import { describe, expect, it } from "vitest";

import { ADMIN_ERROR_CODES, adminErrorResponseSchema } from "./errors";

describe(
  "admin error codes",
  () => {
    it(
      "lists each code once",
      () => {
        expect(new Set(ADMIN_ERROR_CODES).size)
          .toBe(ADMIN_ERROR_CODES.length);
        expect(ADMIN_ERROR_CODES)
          .toEqual([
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
          ]);
      },
    );

    it(
      "parses an unknown code and numeric details",
      () => {
        expect(adminErrorResponseSchema.parse({
          code: "FUTURE_CODE",
          details: { maxLength: 20_000 },
          message: "Later.",
        }))
          .toEqual({
            code: "FUTURE_CODE",
            details: { maxLength: 20_000 },
            message: "Later.",
          });
      },
    );
  },
);
