import { describe, expect, it } from "vitest";

import { LoginConfigError, readLoginConfig } from "./readLoginConfig";

const apiBase = "https://api.admin.example.com";
const loginConfig = {
  clientId: "race-client",
  cognitoDomain: "https://auth.example.com",
  maxReplyLength: 20_000,
  redirectUri: "https://admin.example.com/",
};

const fetchJson = (
  body: unknown,
  status = 200,
): typeof fetch => () => Promise.resolve(Response.json(
  body,
  { status },
));

describe(
  "readLoginConfig",
  () => {
    it(
      "reads the login configuration",
      async () => {
        let requestUrl = "";
        const fetchFn: typeof fetch = (input) => {
          if (typeof input !== "string") {
            throw new TypeError("Expected a string URL.");
          }

          requestUrl = input;

          return Promise.resolve(Response.json(loginConfig));
        };

        await expect(readLoginConfig(
          apiBase,
          fetchFn,
        ))
          .resolves
          .toEqual(loginConfig);
        expect(requestUrl)
          .toBe(`${apiBase}/admin/config`);
      },
    );

    it(
      "rejects a failed configuration response",
      async () => {
        await expect(readLoginConfig(
          apiBase,
          fetchJson(
            { message: "nope" },
            500,
          ),
        ))
          .rejects
          .toBeInstanceOf(LoginConfigError);
      },
    );

    it(
      "rejects a configuration response with the wrong shape",
      async () => {
        await expect(readLoginConfig(
          apiBase,
          fetchJson({ clientId: "" }),
        ))
          .rejects
          .toThrow();
      },
    );
  },
);
