import { describe, expect, it } from "vitest";

import { formatDate } from "./formatDate";

describe(
  "formatDate",
  () => {
    it(
      "formats a valid instant in Polish",
      () => {
        const value = "2026-12-09T10:00:00.000Z";

        expect(formatDate(value))
          .toBe(new Date(value)
            .toLocaleString("pl-PL"));
      },
    );

    it(
      "returns an invalid value unchanged",
      () => {
        expect(formatDate("not-a-date"))
          .toBe("not-a-date");
      },
    );
  },
);
