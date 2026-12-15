import { type BrowserNavigation } from "./browserNavigation";
import {
  buildAppRedirectUri,
  buildAuthorizeUrl,
  buildLogoutUrl,
} from "./cognitoUrls";
import {
  exchangeAuthorizationCode,
  type ExchangeFailure,
} from "./exchangeAuthorizationCode";
import { parseOAuthCallback } from "./oauthCallback";
import { type OAuthSessionStorage } from "./oauthSessionStorage";
import { createCodeChallenge, createRandomToken } from "./pkce";

type AuthState =
  | { accessToken: string, kind: "authenticated" } |
  { kind: "configError" } |
  { kind: "loading" } |
  { kind: "loginError", reason: LoginErrorReason } |
  { kind: "redirecting", reason?: RedirectingReason };

type LoginErrorReason =
  | "loginFailed" |
  "verifierMissing";

type RedirectingReason =
  | "loading" |
  "sessionExpired";

interface RedirectingRef {
  current: boolean
}

const runRedirectOnce = async (
  isRedirectingRef: RedirectingRef,
  redirect: () => Promise<void>,
): Promise<void> => {
  if (isRedirectingRef.current) {
    return;
  }

  isRedirectingRef.current = true;

  try {
    await redirect();
  }
  catch (error) {
    isRedirectingRef.current = false;
    throw error;
  }
};

interface LoginTarget {
  clientId: string
  cognitoDomain: string
  navigation: BrowserNavigation
  storage: OAuthSessionStorage
}

const reasonForFailure = (
  failure: ExchangeFailure,
): LoginErrorReason =>
  failure === "verifierMissing" ?
    "verifierMissing" :
    "loginFailed";

const OAUTH_CALLBACK_PARAMS = [
  "code",
  "state",
  "error",
] as const;

const buildReturnSearch = (href: string): string => {
  const url = new URL(href);

  for (const parameter of OAUTH_CALLBACK_PARAMS) {
    url.searchParams.delete(parameter);
  }

  const search = url.searchParams.toString();

  return search === "" ? "" : `?${search}`;
};

const buildReturnPath = (search: string): string =>
  search.startsWith("?") ? `/${search}` : "/";

const redirectToLogin = async ({
  clientId,
  cognitoDomain,
  navigation,
  storage,
}: LoginTarget): Promise<void> => {
  const codeVerifier = createRandomToken();
  const state = createRandomToken();
  const codeChallenge = await createCodeChallenge(codeVerifier);
  const redirectUri = buildAppRedirectUri(navigation.readOrigin());
  const returnSearch = buildReturnSearch(navigation.readHref());

  storage.savePendingLogin(
    codeVerifier,
    state,
  );

  if (returnSearch !== "") {
    storage.saveReturnQuery(returnSearch);
  }

  navigation.assign(buildAuthorizeUrl({
    clientId,
    codeChallenge,
    cognitoDomain,
    redirectUri,
    state,
  }));
};

const completeAuthentication = async ({
  clientId,
  cognitoDomain,
  fetchFn,
  navigation,
  storage,
}: LoginTarget & { fetchFn?: typeof fetch }): Promise<AuthState> => {
  const callback = parseOAuthCallback(navigation.readHref());

  if (callback.kind === "error") {
    storage.clearPendingLogin();
    navigation.replacePath("/");

    return {
      kind: "loginError",
      reason: "loginFailed",
    };
  }

  if (callback.kind === "code") {
    const returnQuery = storage.readReturnQuery() ?? "";
    const result = await exchangeAuthorizationCode({
      callback,
      clientId,
      cognitoDomain,
      fetchFn,
      redirectUri: buildAppRedirectUri(navigation.readOrigin()),
      storage,
    });

    if (!result.ok) {
      navigation.replacePath("/");

      return {
        kind: "loginError",
        reason: reasonForFailure(result.failure),
      };
    }

    storage.clearReturnQuery();
    navigation.replacePath(buildReturnPath(returnQuery));

    return {
      accessToken: result.idToken,
      kind: "authenticated",
    };
  }

  const accessToken = storage.readAccessToken();

  if (accessToken) {
    return {
      accessToken,
      kind: "authenticated",
    };
  }

  return { kind: "redirecting" };
};

const logout = ({
  clientId,
  cognitoDomain,
  navigation,
  storage,
}: {
  clientId?: string
  cognitoDomain?: string
  navigation: BrowserNavigation
  storage: OAuthSessionStorage
}): void => {
  storage.clearAccessToken();
  storage.clearPendingLogin();
  storage.clearReturnQuery();

  if (!clientId || !cognitoDomain) {
    navigation.reload();
    return;
  }

  const logoutUri = buildAppRedirectUri(navigation.readOrigin());

  navigation.assign(buildLogoutUrl({
    clientId,
    cognitoDomain,
    logoutUri,
  }));
};

const redirectUnauthorizedSession = async (
  target: LoginTarget,
): Promise<void> => {
  target.storage.clearAccessToken();
  await redirectToLogin(target);
};

export {
  type AuthState,
  completeAuthentication,
  logout,
  redirectToLogin,
  redirectUnauthorizedSession,
  runRedirectOnce,
};
