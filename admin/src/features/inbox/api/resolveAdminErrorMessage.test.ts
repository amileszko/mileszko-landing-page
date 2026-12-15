import { describe, expect, it } from "vitest";

import i18next, { initI18next } from "../../../i18n/config";
import {
  type ErrorTranslator,
  resolveAdminErrorMessage,
} from "./resolveAdminErrorMessage";

const translateWithI18next: ErrorTranslator = (
  key,
  values,
): string => {
  return values ?
    i18next.t(
      key,
      values,
    ) :
    i18next.t(key);
};

const translateKey: ErrorTranslator = key => key;

const translateWithValues: ErrorTranslator = (key, values) =>
  values === undefined ?
    key :
    `${key}:${JSON.stringify(values)}`;

describe(
  "resolveAdminErrorMessage",
  () => {
    it(
      "interpolates a known error through the injected translation lookup",
      async () => {
        const formatted = await resolveAdminErrorMessage(
          Response.json({
            code: "REPLY_INVALID",
            details: { maxLength: 12_345 },
          }),
          translateWithValues,
          key => key === "errors:REPLY_INVALID",
        );

        expect(formatted)
          .toBe('errors:REPLY_INVALID:{"maxLength":12345}');
      },
    );

    it(
      "formats default i18n copy and keeps a missing placeholder",
      async () => {
        await initI18next();

        const formatted = await resolveAdminErrorMessage(
          Response.json({
            code: "REPLY_INVALID",
            details: { maxLength: 12_345 },
          }),
          translateWithI18next,
        );
        const unresolved = await resolveAdminErrorMessage(
          Response.json({ code: "REPLY_INVALID" }),
          translateWithI18next,
        );

        expect(formatted)
          .toMatch(/12\s345/);
        expect(unresolved)
          .toContain("maxLength");
      },
    );

    it(
      "uses the generic failure for an unknown code",
      async () => {
        await expect(resolveAdminErrorMessage(
          Response.json({ code: "NOT_A_CODE" }),
          translateKey,
          () => false,
        ))
          .resolves
          .toBe("common:operationFailed");
      },
    );

    it(
      "uses the generic failure when the body is not the error schema",
      async () => {
        await expect(resolveAdminErrorMessage(
          Response.json({ message: "missing code" }),
          translateKey,
        ))
          .resolves
          .toBe("common:operationFailed");
        await expect(resolveAdminErrorMessage(
          new Response(
            "not-json",
            {
              headers: { "content-type": "text/plain" },
              status: 500,
            },
          ),
          translateKey,
        ))
          .resolves
          .toBe("common:operationFailed");
      },
    );
  },
);
