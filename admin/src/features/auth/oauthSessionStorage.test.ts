import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { createMemoryStorage } from "./createMemoryStorage";
import { createOAuthSessionStorage } from "./oauthSessionStorage";

const ACCESS_TOKEN_KEY = "mileszko_admin_access_token";
const CODE_VERIFIER_KEY = "mileszko_admin_code_verifier";
const OAUTH_STATE_KEY = "mileszko_admin_oauth_state";
const RETURN_QUERY_KEY = "mileszko_admin_return_query";

describe(
  "createOAuthSessionStorage",
  () => {
    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it(
      "stores and clears the access token under the legacy key",
      () => {
        const storage = createMemoryStorage();
        const session = createOAuthSessionStorage(storage);

        session.writeAccessToken("id-token");

        expect(storage.getItem(ACCESS_TOKEN_KEY))
          .toBe("id-token");
        expect(session.readAccessToken())
          .toBe("id-token");

        session.clearAccessToken();

        expect(session.readAccessToken())
          .toBeUndefined();
        expect(storage.getItem(CODE_VERIFIER_KEY))
          .toBeUndefined();
      },
    );

    it(
      "stores and clears a pending login without touching the access token",
      () => {
        const storage = createMemoryStorage();
        const session = createOAuthSessionStorage(storage);

        session.writeAccessToken("id-token");
        session.savePendingLogin(
          "verifier",
          "state",
        );

        expect(session.readPendingLogin())
          .toEqual({
            codeVerifier: "verifier",
            state: "state",
          });
        expect(storage.getItem(CODE_VERIFIER_KEY))
          .toBe("verifier");
        expect(storage.getItem(OAUTH_STATE_KEY))
          .toBe("state");

        session.clearPendingLogin();

        expect(session.readPendingLogin())
          .toEqual({
            codeVerifier: undefined,
            state: undefined,
          });
        expect(session.readAccessToken())
          .toBe("id-token");
      },
    );

    it(
      "reads a missing pending login as undefined fields",
      () => {
        const session = createOAuthSessionStorage(createMemoryStorage());

        expect(session.readPendingLogin())
          .toEqual({
            codeVerifier: undefined,
            state: undefined,
          });
        expect(session.readAccessToken())
          .toBeUndefined();
      },
    );

    it(
      "stores and clears the return query under the new key",
      () => {
        const storage = createMemoryStorage();
        const session = createOAuthSessionStorage(storage);

        session.saveReturnQuery("?direction=inbound&message=m-1");

        expect(storage.getItem(RETURN_QUERY_KEY))
          .toBe("?direction=inbound&message=m-1");
        expect(session.readReturnQuery())
          .toBe("?direction=inbound&message=m-1");

        session.saveReturnQuery("");

        expect(session.readReturnQuery())
          .toBeUndefined();

        session.saveReturnQuery("?message=m-2");
        session.clearReturnQuery();

        expect(session.readReturnQuery())
          .toBeUndefined();
      },
    );

    it(
      "stores the session in sessionStorage by default",
      () => {
        const values = new Map<string, string>();

        vi.stubGlobal(
          "sessionStorage",
          {
            getItem: (key: string) => values.get(key),
            removeItem: (key: string) => {
              values.delete(key);
            },
            setItem: (key: string, value: string) => {
              values.set(
                key,
                value,
              );
            },
          },
        );

        const session = createOAuthSessionStorage();

        session.writeAccessToken("id-token");
        session.savePendingLogin(
          "verifier",
          "state",
        );

        expect(session.readAccessToken())
          .toBe("id-token");
        expect(session.readPendingLogin())
          .toEqual({
            codeVerifier: "verifier",
            state: "state",
          });

        session.clearAccessToken();
        session.clearPendingLogin();

        expect(session.readAccessToken())
          .toBeUndefined();
        expect(session.readPendingLogin())
          .toEqual({
            codeVerifier: undefined,
            state: undefined,
          });
      },
    );
  },
);
