import { describe, expect, it } from "vitest";

import {
  completeAuthentication,
  logout,
  redirectToLogin,
  redirectUnauthorizedSession,
  runRedirectOnce,
} from "./authFlow";
import { type BrowserNavigation } from "./browserNavigation";
import { createMemoryStorage } from "./createMemoryStorage";
import { createOAuthSessionStorage } from "./oauthSessionStorage";
import { createCodeChallenge } from "./pkce";

const clientId = "race-client";
const cognitoDomain = "https://auth.example.com";
const origin = "https://admin.example.com";

const createNavigation = (href: string) => {
  const assigned: string[] = [];
  let reloaded = false;
  let replacedPath: string | undefined;
  const navigation: BrowserNavigation = {
    assign: (url) => {
      assigned.push(url);
    },
    readHref: () => href,
    readOrigin: () => origin,
    reload: () => {
      reloaded = true;
    },
    replacePath: (path) => {
      replacedPath = path;
    },
  };

  return {
    assigned,
    navigation,
    reloaded: () => reloaded,
    replacedPath: () => replacedPath,
  };
};

const createSession = () =>
  createOAuthSessionStorage(createMemoryStorage());

const fetchThatMustNotRun: typeof fetch = () => {
  throw new Error("The token endpoint must not be called.");
};

const fetchIdToken: typeof fetch = () => Promise.resolve(Response.json({
  id_token: "id-token",
}));

const fetchRejectedCode: typeof fetch = () => Promise.resolve(new Response(
  "",
  { status: 400 },
));

describe(
  "redirectToLogin",
  () => {
    it(
      "stores a verifier and sends the legacy authorize parameters",
      async () => {
        const storage = createSession();
        const navigation = createNavigation(`${origin}/`);

        await redirectToLogin({
          clientId,
          cognitoDomain,
          navigation: navigation.navigation,
          storage,
        });

        expect(navigation.assigned)
          .toHaveLength(1);

        const authorizeUrl = navigation.assigned[0];

        if (!authorizeUrl) {
          throw new Error("Expected an authorize redirect.");
        }

        const parameters = new URL(authorizeUrl).searchParams;
        const pending = storage.readPendingLogin();

        expect(authorizeUrl.startsWith(`${cognitoDomain}/oauth2/authorize?`))
          .toBe(true);
        expect(parameters.get("client_id"))
          .toBe(clientId);
        expect(parameters.get("code_challenge_method"))
          .toBe("S256");
        expect(parameters.get("response_type"))
          .toBe("code");
        expect(parameters.get("scope"))
          .toBe("openid email");
        expect(parameters.get("redirect_uri"))
          .toBe(`${origin}/`);
        expect(parameters.get("state"))
          .toBe(pending.state);
        expect(pending.codeVerifier)
          .toEqual(expect.any(String));

        const codeVerifier = pending.codeVerifier;

        if (!codeVerifier) {
          throw new Error("Expected a stored verifier.");
        }

        await expect(createCodeChallenge(codeVerifier))
          .resolves
          .toBe(parameters.get("code_challenge"));
        expect(storage.readReturnQuery())
          .toBeUndefined();
      },
    );

    it(
      "saves the non-OAuth query for the return trip",
      async () => {
        const storage = createSession();
        const navigation = createNavigation(
          `${origin}/?direction=inbound&code=old&message=m-1&state=old&error=denied`,
        );

        await redirectToLogin({
          clientId,
          cognitoDomain,
          navigation: navigation.navigation,
          storage,
        });

        expect(storage.readReturnQuery())
          .toBe("?direction=inbound&message=m-1");
      },
    );

    it(
      "preserves the saved deep link when retrying login",
      async () => {
        const storage = createSession();
        const firstNavigation = createNavigation(
          `${origin}/?direction=inbound&message=m-1`,
        );
        const retryNavigation = createNavigation(`${origin}/`);

        await redirectToLogin({
          clientId,
          cognitoDomain,
          navigation: firstNavigation.navigation,
          storage,
        });
        await redirectToLogin({
          clientId,
          cognitoDomain,
          navigation: retryNavigation.navigation,
          storage,
        });

        expect(storage.readReturnQuery())
          .toBe("?direction=inbound&message=m-1");
      },
    );
  },
);

describe(
  "completeAuthentication",
  () => {
    it(
      "shows a retry after an OAuth error and removes the callback",
      async () => {
        const storage = createSession();
        const navigation = createNavigation(`${origin}/?error=access_denied`);

        storage.savePendingLogin(
          "verifier",
          "state",
        );

        await expect(completeAuthentication({
          clientId,
          cognitoDomain,
          fetchFn: fetchThatMustNotRun,
          navigation: navigation.navigation,
          storage,
        }))
          .resolves
          .toEqual({
            kind: "loginError",
            reason: "loginFailed",
          });
        expect(navigation.replacedPath())
          .toBe("/");
        expect(navigation.assigned)
          .toHaveLength(0);
        expect(storage.readPendingLogin())
          .toEqual({
            codeVerifier: undefined,
            state: undefined,
          });
      },
    );

    it(
      "stores the id token after a successful code exchange",
      async () => {
        const storage = createSession();
        const navigation = createNavigation(`${origin}/?code=auth-code&state=state`);

        storage.savePendingLogin(
          "verifier",
          "state",
        );

        await expect(completeAuthentication({
          clientId,
          cognitoDomain,
          fetchFn: fetchIdToken,
          navigation: navigation.navigation,
          storage,
        }))
          .resolves
          .toEqual({
            accessToken: "id-token",
            kind: "authenticated",
          });
        expect(navigation.replacedPath())
          .toBe("/");
        expect(storage.readAccessToken())
          .toBe("id-token");
      },
    );

    it(
      "restores the saved return query after a successful exchange",
      async () => {
        const storage = createSession();
        const navigation = createNavigation(`${origin}/?code=auth-code&state=state`);

        storage.savePendingLogin(
          "verifier",
          "state",
        );
        storage.saveReturnQuery("?direction=inbound&message=m-1");

        await expect(completeAuthentication({
          clientId,
          cognitoDomain,
          fetchFn: fetchIdToken,
          navigation: navigation.navigation,
          storage,
        }))
          .resolves
          .toEqual({
            accessToken: "id-token",
            kind: "authenticated",
          });
        expect(navigation.replacedPath())
          .toBe("/?direction=inbound&message=m-1");
        expect(storage.readReturnQuery())
          .toBeUndefined();
      },
    );

    it(
      "falls back to the root path for a malformed return query",
      async () => {
        const storage = createSession();
        const navigation = createNavigation(`${origin}/?code=auth-code&state=state`);

        storage.savePendingLogin(
          "verifier",
          "state",
        );
        storage.saveReturnQuery("/evil.com");

        await expect(completeAuthentication({
          clientId,
          cognitoDomain,
          fetchFn: fetchIdToken,
          navigation: navigation.navigation,
          storage,
        }))
          .resolves
          .toEqual({
            accessToken: "id-token",
            kind: "authenticated",
          });
        expect(navigation.replacedPath())
          .toBe("/");
      },
    );

    it(
      "asks for a new login when the verifier is missing",
      async () => {
        const storage = createSession();
        const navigation = createNavigation(`${origin}/?code=auth-code&state=state`);

        await expect(completeAuthentication({
          clientId,
          cognitoDomain,
          fetchFn: fetchThatMustNotRun,
          navigation: navigation.navigation,
          storage,
        }))
          .resolves
          .toEqual({
            kind: "loginError",
            reason: "verifierMissing",
          });
        expect(navigation.replacedPath())
          .toBe("/");
      },
    );

    it(
      "clears the pending login when the token endpoint rejects the code",
      async () => {
        const storage = createSession();
        const navigation = createNavigation(`${origin}/?code=invalid&state=state`);

        storage.savePendingLogin(
          "verifier",
          "state",
        );

        await expect(completeAuthentication({
          clientId,
          cognitoDomain,
          fetchFn: fetchRejectedCode,
          navigation: navigation.navigation,
          storage,
        }))
          .resolves
          .toEqual({
            kind: "loginError",
            reason: "loginFailed",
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
      "reuses an existing access token",
      async () => {
        const storage = createSession();
        const navigation = createNavigation(`${origin}/`);

        storage.writeAccessToken("existing-token");

        await expect(completeAuthentication({
          clientId,
          cognitoDomain,
          fetchFn: fetchThatMustNotRun,
          navigation: navigation.navigation,
          storage,
        }))
          .resolves
          .toEqual({
            accessToken: "existing-token",
            kind: "authenticated",
          });
        expect(navigation.assigned)
          .toHaveLength(0);
        expect(navigation.replacedPath())
          .toBeUndefined();
      },
    );

    it(
      "asks for a redirect when no session exists",
      async () => {
        const storage = createSession();
        const navigation = createNavigation(`${origin}/`);

        await expect(completeAuthentication({
          clientId,
          cognitoDomain,
          navigation: navigation.navigation,
          storage,
        }))
          .resolves
          .toEqual({ kind: "redirecting" });
        expect(navigation.assigned)
          .toHaveLength(0);
      },
    );
  },
);

describe(
  "logout",
  () => {
    it(
      "clears the token and redirects to the Cognito logout URL",
      () => {
        const storage = createSession();
        const navigation = createNavigation(`${origin}/`);

        storage.writeAccessToken("existing-token");
        storage.savePendingLogin(
          "verifier",
          "state",
        );
        storage.saveReturnQuery("?message=m-1");
        logout({
          clientId,
          cognitoDomain,
          navigation: navigation.navigation,
          storage,
        });

        const logoutUrl = navigation.assigned[0];

        if (!logoutUrl) {
          throw new Error("Expected a logout redirect.");
        }

        const parameters = new URL(logoutUrl).searchParams;

        expect(logoutUrl.startsWith(`${cognitoDomain}/logout?`))
          .toBe(true);
        expect(parameters.get("client_id"))
          .toBe(clientId);
        expect(parameters.get("logout_uri"))
          .toBe(`${origin}/`);
        expect(storage.readAccessToken())
          .toBeUndefined();
        expect(storage.readPendingLogin())
          .toEqual({
            codeVerifier: undefined,
            state: undefined,
          });
        expect(storage.readReturnQuery())
          .toBeUndefined();
        expect(navigation.reloaded())
          .toBe(false);
      },
    );

    it(
      "reloads when the login configuration is missing",
      () => {
        const storage = createSession();
        const navigation = createNavigation(`${origin}/`);

        storage.writeAccessToken("existing-token");
        logout({
          navigation: navigation.navigation,
          storage,
        });

        expect(navigation.reloaded())
          .toBe(true);
        expect(navigation.assigned)
          .toHaveLength(0);
        expect(storage.readAccessToken())
          .toBeUndefined();
      },
    );

    it(
      "reloads when only part of the logout configuration is missing",
      () => {
        const storage = createSession();
        const navigation = createNavigation(`${origin}/`);

        logout({
          clientId,
          navigation: navigation.navigation,
          storage,
        });

        expect(navigation.reloaded())
          .toBe(true);
        expect(navigation.assigned)
          .toHaveLength(0);
      },
    );
  },
);

describe(
  "redirectUnauthorizedSession",
  () => {
    it(
      "clears the token before starting a new login",
      async () => {
        const storage = createSession();
        const navigation = createNavigation(`${origin}/`);

        storage.writeAccessToken("existing-token");
        await redirectUnauthorizedSession({
          clientId,
          cognitoDomain,
          navigation: navigation.navigation,
          storage,
        });

        expect(storage.readAccessToken())
          .toBeUndefined();
        expect(navigation.assigned)
          .toHaveLength(1);
        expect(storage.readPendingLogin().codeVerifier)
          .toEqual(expect.any(String));
      },
    );
  },
);

describe(
  "runRedirectOnce",
  () => {
    it(
      "invokes the redirect once when two 401 redirects race",
      async () => {
        const isRedirectingRef = { current: false };
        let redirectCalls = 0;
        const redirect = () => {
          redirectCalls += 1;

          return new Promise<void>((resolve) => {
            setTimeout(resolve, 0);
          });
        };

        const first = runRedirectOnce(
          isRedirectingRef,
          redirect,
        );
        const second = runRedirectOnce(
          isRedirectingRef,
          redirect,
        );

        expect(redirectCalls)
          .toBe(1);
        await Promise.all([
          first,
          second,
        ]);
        expect(redirectCalls)
          .toBe(1);
      },
    );

    it(
      "allows a new redirect after a failure",
      async () => {
        const isRedirectingRef = { current: false };

        await expect(runRedirectOnce(
          isRedirectingRef,
          () => Promise.reject(new Error("redirect failed")),
        ))
          .rejects
          .toThrow("redirect failed");

        expect(isRedirectingRef.current)
          .toBe(false);
      },
    );
  },
);
