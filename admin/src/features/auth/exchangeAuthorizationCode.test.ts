import { describe, expect, it } from "vitest";

import { createMemoryStorage } from "./createMemoryStorage";
import { exchangeAuthorizationCode } from "./exchangeAuthorizationCode";
import { createOAuthSessionStorage } from "./oauthSessionStorage";

const clientId = "client-id";
const cognitoDomain = "https://auth.example.com";
const redirectUri = "https://admin.example.com/";
const codeVerifier = "verifier";
const state = "expected-state";

const callback = {
  code: "auth-code",
  state,
};

const tokenUrl = `${cognitoDomain}/oauth2/token`;

const createSession = () =>
  createOAuthSessionStorage(createMemoryStorage());

const requestTarget = (input: Parameters<typeof fetch>[0]): string => {
  if (typeof input === "string") {
    return input;
  }

  return input instanceof URL ? input.toString() : input.url;
};

const fetchThatMustNotRun: typeof fetch = () => {
  throw new Error("The token endpoint must not be called.");
};

const fetchRejectedCode: typeof fetch = () => Promise.resolve(new Response(
  "",
  { status: 400 },
));

const fetchRejectedCodeWithToken: typeof fetch = () =>
  Promise.resolve(Response.json(
    { id_token: "id-token" },
    { status: 400 },
  ));

const fetchNetworkFailure: typeof fetch = () =>
  Promise.reject(new TypeError("Failed to fetch"));

const fetchInvalidJson: typeof fetch = () =>
  Promise.resolve(new Response(
    "<html>proxy error</html>",
    {
      headers: { "content-type": "text/html" },
      status: 200,
    },
  ));

const fetchEmptyToken: typeof fetch = () => Promise.resolve(Response.json({
  id_token: "",
}));

const fetchMissingToken: typeof fetch = () =>
  Promise.resolve(Response.json({}));

const fetchNumericToken: typeof fetch = () => Promise.resolve(Response.json({
  id_token: 1,
}));

const fetchNullBody: typeof fetch = () =>
  Promise.resolve(Response.json(JSON.parse("null")));

describe(
  "exchangeAuthorizationCode",
  () => {
    it(
      "stores the id token and clears the pending login",
      async () => {
        const storage = createSession();

        storage.savePendingLogin(
          codeVerifier,
          state,
        );

        let requestUrl = "";
        let requestMethod = "";
        let requestHeaders: HeadersInit | undefined;
        let requestBody: undefined | URLSearchParams;
        const fetchFn: typeof fetch = (input, init) => {
          requestUrl = requestTarget(input);
          requestMethod = init?.method ?? "";
          requestHeaders = init?.headers;

          if (init?.body instanceof URLSearchParams) {
            requestBody = init.body;
          }

          return Promise.resolve(Response.json({
            extra: "ignored",
            id_token: "id-token",
          }));
        };

        await expect(exchangeAuthorizationCode({
          callback,
          clientId,
          cognitoDomain,
          fetchFn,
          redirectUri,
          storage,
        }))
          .resolves
          .toEqual({
            idToken: "id-token",
            ok: true,
          });

        expect(requestUrl)
          .toBe(tokenUrl);
        expect(requestMethod)
          .toBe("POST");
        expect(requestHeaders)
          .toEqual({
            "Content-Type": "application/x-www-form-urlencoded",
          });
        if (!(requestBody instanceof URLSearchParams)) {
          throw new TypeError("Expected a URLSearchParams body.");
        }

        expect(Object.fromEntries(requestBody.entries()))
          .toEqual({
            client_id: clientId,
            code: callback.code,
            code_verifier: codeVerifier,
            grant_type: "authorization_code",
            redirect_uri: redirectUri,
          });
        expect(storage.readAccessToken())
          .toBe("id-token");
        expect(storage.readPendingLogin())
          .toEqual({
            codeVerifier: undefined,
            state: undefined,
          });
      },
    );

    it(
      "clears a missing verifier and does not call the token endpoint",
      async () => {
        const values = createMemoryStorage();
        const storage = createOAuthSessionStorage(values);

        values.setItem(
          "mileszko_admin_oauth_state",
          "leftover-state",
        );

        await expect(exchangeAuthorizationCode({
          callback,
          clientId,
          cognitoDomain,
          fetchFn: fetchThatMustNotRun,
          redirectUri,
          storage,
        }))
          .resolves
          .toEqual({
            failure: "verifierMissing",
            ok: false,
          });
        expect(storage.readPendingLogin())
          .toEqual({
            codeVerifier: undefined,
            state: undefined,
          });
        expect(storage.readAccessToken())
          .toBeUndefined();
      },
    );

    it(
      "rejects a state that does not match the stored value",
      async () => {
        const storage = createSession();

        storage.savePendingLogin(
          codeVerifier,
          state,
        );

        await expect(exchangeAuthorizationCode({
          callback: {
            code: callback.code,
            state: "other-state",
          },
          clientId,
          cognitoDomain,
          fetchFn: fetchThatMustNotRun,
          redirectUri,
          storage,
        }))
          .resolves
          .toEqual({
            failure: "stateMismatch",
            ok: false,
          });
        expect(storage.readPendingLogin())
          .toEqual({
            codeVerifier: undefined,
            state: undefined,
          });
        expect(storage.readAccessToken())
          .toBeUndefined();
      },
    );

    it(
      "rejects a callback that has no state",
      async () => {
        const storage = createSession();

        storage.savePendingLogin(
          codeVerifier,
          state,
        );

        await expect(exchangeAuthorizationCode({
          callback: {
            code: callback.code,
            state: undefined,
          },
          clientId,
          cognitoDomain,
          fetchFn: fetchThatMustNotRun,
          redirectUri,
          storage,
        }))
          .resolves
          .toEqual({
            failure: "stateMismatch",
            ok: false,
          });
      },
    );

    it(
      "rejects a pending login that has no stored state",
      async () => {
        const values = createMemoryStorage();
        const storage = createOAuthSessionStorage(values);

        storage.savePendingLogin(
          codeVerifier,
          state,
        );
        values.removeItem("mileszko_admin_oauth_state");

        await expect(exchangeAuthorizationCode({
          callback,
          clientId,
          cognitoDomain,
          fetchFn: fetchThatMustNotRun,
          redirectUri,
          storage,
        }))
          .resolves
          .toEqual({
            failure: "stateMismatch",
            ok: false,
          });
        expect(storage.readPendingLogin().codeVerifier)
          .toBeUndefined();
      },
    );

    it(
      "clears the pending login when the token endpoint rejects the code",
      async () => {
        const storage = createSession();

        storage.savePendingLogin(
          codeVerifier,
          state,
        );

        await expect(exchangeAuthorizationCode({
          callback,
          clientId,
          cognitoDomain,
          fetchFn: fetchRejectedCode,
          redirectUri,
          storage,
        }))
          .resolves
          .toEqual({
            failure: "exchangeFailed",
            ok: false,
          });
        expect(storage.readPendingLogin())
          .toEqual({
            codeVerifier: undefined,
            state: undefined,
          });
        expect(storage.readAccessToken())
          .toBeUndefined();
      },
    );

    it(
      "rejects a non-ok response even when it includes a token",
      async () => {
        const storage = createSession();

        storage.savePendingLogin(
          codeVerifier,
          state,
        );

        await expect(exchangeAuthorizationCode({
          callback,
          clientId,
          cognitoDomain,
          fetchFn: fetchRejectedCodeWithToken,
          redirectUri,
          storage,
        }))
          .resolves
          .toEqual({
            failure: "exchangeFailed",
            ok: false,
          });
        expect(storage.readPendingLogin())
          .toEqual({
            codeVerifier: undefined,
            state: undefined,
          });
        expect(storage.readAccessToken())
          .toBeUndefined();
      },
    );

    it(
      "clears the pending login when the token request fails on the network",
      async () => {
        const storage = createSession();

        storage.savePendingLogin(
          codeVerifier,
          state,
        );

        await expect(exchangeAuthorizationCode({
          callback,
          clientId,
          cognitoDomain,
          fetchFn: fetchNetworkFailure,
          redirectUri,
          storage,
        }))
          .resolves
          .toEqual({
            failure: "exchangeFailed",
            ok: false,
          });
        expect(storage.readPendingLogin())
          .toEqual({
            codeVerifier: undefined,
            state: undefined,
          });
        expect(storage.readAccessToken())
          .toBeUndefined();
      },
    );

    it(
      "clears the pending login when the token response is not json",
      async () => {
        const storage = createSession();

        storage.savePendingLogin(
          codeVerifier,
          state,
        );

        await expect(exchangeAuthorizationCode({
          callback,
          clientId,
          cognitoDomain,
          fetchFn: fetchInvalidJson,
          redirectUri,
          storage,
        }))
          .resolves
          .toEqual({
            failure: "exchangeFailed",
            ok: false,
          });
        expect(storage.readPendingLogin())
          .toEqual({
            codeVerifier: undefined,
            state: undefined,
          });
        expect(storage.readAccessToken())
          .toBeUndefined();
      },
    );

    it(
      "clears the pending login when the token response has no id token",
      async () => {
        const storage = createSession();

        storage.savePendingLogin(
          codeVerifier,
          state,
        );

        await expect(exchangeAuthorizationCode({
          callback,
          clientId,
          cognitoDomain,
          fetchFn: fetchEmptyToken,
          redirectUri,
          storage,
        }))
          .resolves
          .toEqual({
            failure: "tokenMissing",
            ok: false,
          });
        expect(storage.readPendingLogin())
          .toEqual({
            codeVerifier: undefined,
            state: undefined,
          });
        expect(storage.readAccessToken())
          .toBeUndefined();
      },
    );

    it(
      "rejects a token response without an id token field",
      async () => {
        const storage = createSession();

        storage.savePendingLogin(
          codeVerifier,
          state,
        );

        await expect(exchangeAuthorizationCode({
          callback,
          clientId,
          cognitoDomain,
          fetchFn: fetchMissingToken,
          redirectUri,
          storage,
        }))
          .resolves
          .toEqual({
            failure: "tokenMissing",
            ok: false,
          });
        expect(storage.readPendingLogin())
          .toEqual({
            codeVerifier: undefined,
            state: undefined,
          });
        expect(storage.readAccessToken())
          .toBeUndefined();
      },
    );

    it(
      "rejects a non-string id token",
      async () => {
        const storage = createSession();

        storage.savePendingLogin(
          codeVerifier,
          state,
        );

        await expect(exchangeAuthorizationCode({
          callback,
          clientId,
          cognitoDomain,
          fetchFn: fetchNumericToken,
          redirectUri,
          storage,
        }))
          .resolves
          .toEqual({
            failure: "tokenMissing",
            ok: false,
          });
        expect(storage.readAccessToken())
          .toBeUndefined();
      },
    );

    it(
      "rejects a token response that is not the expected object",
      async () => {
        const storage = createSession();

        storage.savePendingLogin(
          codeVerifier,
          state,
        );

        await expect(exchangeAuthorizationCode({
          callback,
          clientId,
          cognitoDomain,
          fetchFn: fetchNullBody,
          redirectUri,
          storage,
        }))
          .resolves
          .toEqual({
            failure: "tokenMissing",
            ok: false,
          });
      },
    );
  },
);
