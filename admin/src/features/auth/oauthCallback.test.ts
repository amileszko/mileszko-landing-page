import { describe, expect, it } from "vitest";

import { parseOAuthCallback } from "./oauthCallback";

const origin = "https://admin.example.com/";

describe(
  "parseOAuthCallback",
  () => {
    it(
      "prefers an OAuth error over a code",
      () => {
        expect(parseOAuthCallback(`${origin}?error=access_denied&code=abc`))
          .toEqual({ kind: "error" });
      },
    );

    it(
      "ignores an empty error parameter",
      () => {
        expect(parseOAuthCallback(`${origin}?error=&code=abc&state=state`))
          .toEqual({
            code: "abc",
            kind: "code",
            state: "state",
          });
      },
    );

    it(
      "returns a code and an optional state",
      () => {
        expect(parseOAuthCallback(`${origin}?code=abc`))
          .toEqual({
            code: "abc",
            kind: "code",
            state: undefined,
          });
      },
    );

    it(
      "returns none when the code is missing or empty",
      () => {
        expect(parseOAuthCallback(origin))
          .toEqual({ kind: "none" });
        expect(parseOAuthCallback(`${origin}?code=&state=state`))
          .toEqual({ kind: "none" });
      },
    );
  },
);
