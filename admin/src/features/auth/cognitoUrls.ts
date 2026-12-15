const OAUTH_SCOPE = "openid email";

interface AuthorizeUrlInput {
  clientId: string
  codeChallenge: string
  cognitoDomain: string
  redirectUri: string
  state: string
}

interface LogoutUrlInput {
  clientId: string
  cognitoDomain: string
  logoutUri: string
}

const normalizeCognitoDomain = (cognitoDomain: string): string =>
  cognitoDomain.replace(
    /\/+$/u,
    "",
  );

const buildAuthorizeUrl = ({
  clientId,
  codeChallenge,
  cognitoDomain,
  redirectUri,
  state,
}: AuthorizeUrlInput): string => {
  const parameters = new URLSearchParams({
    client_id: clientId,
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
    redirect_uri: redirectUri,
    response_type: "code",
    scope: OAUTH_SCOPE,
    state,
  });

  return `${normalizeCognitoDomain(cognitoDomain)}/oauth2/authorize?${parameters.toString()}`;
};

const buildTokenUrl = (cognitoDomain: string): string =>
  `${normalizeCognitoDomain(cognitoDomain)}/oauth2/token`;

const buildLogoutUrl = ({
  clientId,
  cognitoDomain,
  logoutUri,
}: LogoutUrlInput): string => {
  const parameters = new URLSearchParams({
    client_id: clientId,
    logout_uri: logoutUri,
  });

  return `${normalizeCognitoDomain(cognitoDomain)}/logout?${parameters.toString()}`;
};

const buildAppRedirectUri = (origin: string): string => `${origin}/`;

export {
  buildAppRedirectUri,
  buildAuthorizeUrl,
  buildLogoutUrl,
  buildTokenUrl,
};
