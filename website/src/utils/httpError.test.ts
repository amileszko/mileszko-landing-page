import { describe, expect, it } from "vitest";

import { getHttpStatus, resolveSubmissionErrorKey } from "./httpError";

describe(
  "getHttpStatus",
  () => {
    it(
      "reads the status from a Response",
      () => {
        expect(getHttpStatus(new Response(
          undefined,
          { status: 413 },
        )))
          .toBe(413);
      },
    );

    it(
      "reads the status from fetch-style errors",
      () => {
        expect(getHttpStatus({ response: { status: 429 } }))
          .toBe(429);
        expect(getHttpStatus({ status: 502 }))
          .toBe(502);
      },
    );

    it(
      "returns undefined when no numeric status exists",
      () => {
        for (const error of [
          undefined,
          false,
          new Error("offline"),
          { response: { status: "413" } },
          { status: "500" },
        ]) {
          expect(getHttpStatus(error))
            .toBeUndefined();
        }
      },
    );
  },
);

describe(
  "resolveSubmissionErrorKey",
  () => {
    it(
      "reports offline only when the status is unknown",
      () => {
        expect(resolveSubmissionErrorKey(undefined))
          .toBe("errorOffline");
      },
    );

    it(
      "maps known statuses to specific messages",
      () => {
        expect(resolveSubmissionErrorKey(413))
          .toBe("errorTooLarge");
        expect(resolveSubmissionErrorKey(429))
          .toBe("errorRateLimited");
        expect(resolveSubmissionErrorKey(500))
          .toBe("errorServer");
        expect(resolveSubmissionErrorKey(503))
          .toBe("errorServer");
      },
    );

    it(
      "maps every other 4xx status to a bad request instead of offline",
      () => {
        for (const status of [
          400,
          401,
          403,
          404,
          415,
          422,
        ]) {
          expect(resolveSubmissionErrorKey(status))
            .toBe("errorBadRequest");
        }
      },
    );
  },
);
