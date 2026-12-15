import { z } from "@mileszko-landing-page/admin-contract/zod";

import { buildTokenUrl } from "./cognitoUrls";
import { type OAuthSessionStorage } from "./oauthSessionStorage";

const tokenResponseSchema = z.object({
  id_token: z.string()
    .min(1),
});

interface ExchangeAuthorizationCodeInput {
  callback: {
    code: string
    state: string | undefined
  }
  clientId: string
  cognitoDomain: string
  fetchFn?: typeof fetch
  redirectUri: string
  storage: OAuthSessionStorage
}

type ExchangeFailure =
  | "exchangeFailed" |
  "stateMismatch" |
  "tokenMissing" |
  "verifierMissing";

type ExchangeResult =
  | { failure: ExchangeFailure, ok: false } |
  { idToken: string, ok: true };

const exchangeAuthorizationCode = async ({
  callback,
  clientId,
  cognitoDomain,
  fetchFn = fetch,
  redirectUri,
  storage,
}: ExchangeAuthorizationCodeInput): Promise<ExchangeResult> => {
  const fail = (failure: ExchangeFailure): ExchangeResult => {
    storage.clearPendingLogin();

    return {
      failure,
      ok: false,
    };
  };

  const { codeVerifier, state } = storage.readPendingLogin();

  if (!codeVerifier) {
    return fail("verifierMissing");
  }

  if (!state || callback.state !== state) {
    return fail("stateMismatch");
  }

  let response: Response;

  try {
    response = await fetchFn(
      buildTokenUrl(cognitoDomain),
      {
        body: new URLSearchParams({
          client_id: clientId,
          code: callback.code,
          code_verifier: codeVerifier,
          grant_type: "authorization_code",
          redirect_uri: redirectUri,
        }),
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        method: "POST",
      },
    );
  }
  catch {
    return fail("exchangeFailed");
  }

  if (!response.ok) {
    return fail("exchangeFailed");
  }

  let payload: unknown;

  try {
    payload = await response.json();
  }
  catch {
    return fail("exchangeFailed");
  }

  const parsed = tokenResponseSchema.safeParse(payload);

  if (!parsed.success) {
    return fail("tokenMissing");
  }

  storage.clearPendingLogin();
  storage.writeAccessToken(parsed.data.id_token);

  return {
    idToken: parsed.data.id_token,
    ok: true,
  };
};

export {
  exchangeAuthorizationCode,
  type ExchangeFailure,
  type ExchangeResult,
};
