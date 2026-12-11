import { describe, expect, it } from "vitest";
import { z } from "zod";

import { parseOrThrow, ValidationError } from "./validationError";

const emailSchema = z.object({
  email: z.email()
    .meta({
      details: { maxLength: 100 },
      errorCode: "INVALID_EMAIL",
    }),
});

const parseEmail = (input: unknown) => parseOrThrow(
  emailSchema,
  input,
);

const captureError = (callback: () => void): ValidationError => {
  try {
    callback();
  }
  catch (error) {
    if (error instanceof ValidationError) {
      return error;
    }

    throw error;
  }

  throw new Error("Expected ValidationError.");
};

describe(
  "parseOrThrow",
  () => {
    it(
      "returns parsed data for a valid schema",
      () => {
        expect(parseEmail({ email: "jan@example.com" }))
          .toEqual({ email: "jan@example.com" });
      },
    );

    it(
      "uses the Zod metadata code, message and details",
      () => {
        const error = captureError(() => {
          parseEmail({ email: "invalid" });
        });

        expect(error.code)
          .toBe("INVALID_EMAIL");
        expect(error.details)
          .toEqual({ maxLength: 100 });
        expect(error.message)
          .toContain("INVALID_INPUT::");
        expect(error.message)
          .toContain("INVALID_EMAIL");
        expect(error.message)
          .toContain('"details":{"maxLength":100}');
      },
    );

    it(
      "falls back when the schema has no field shape metadata",
      () => {
        const error = captureError(() => {
          parseOrThrow(
            z.string(),
            123,
          );
        });

        expect(error.code)
          .toBe("INVALID_INPUT");
      },
    );

    it(
      "attaches the request id to the serialized payload",
      () => {
        const error = captureError(() => {
          parseEmail({ email: "invalid" });
        });

        expect(error.withRequestId("request-1").message)
          .toContain('"requestId":"request-1"');
      },
    );

    it(
      "uses the generic fallback code when metadata has no error code",
      () => {
        const error = captureError(() => {
          parseOrThrow(
            z.object({ name: z.string() }),
            { name: 123 },
          );
        });

        expect(error.code)
          .toBe("INVALID_INPUT");
      },
    );
  },
);
