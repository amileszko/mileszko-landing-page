const ACCESS_TOKEN_KEY = "mileszko_admin_access_token";
const CODE_VERIFIER_KEY = "mileszko_admin_code_verifier";
const OAUTH_STATE_KEY = "mileszko_admin_oauth_state";
const RETURN_QUERY_KEY = "mileszko_admin_return_query";

interface OAuthKeyValueStorage {
  getItem: (key: string) => string | undefined
  removeItem: (key: string) => void
  setItem: (key: string, value: string) => void
}

const browserOAuthStorage: OAuthKeyValueStorage = {
  getItem: key => sessionStorage.getItem(key) ?? undefined,
  removeItem: (key) => {
    sessionStorage.removeItem(key);
  },
  setItem: (key, value) => {
    sessionStorage.setItem(
      key,
      value,
    );
  },
};

const createOAuthSessionStorage = (
  storage: OAuthKeyValueStorage = browserOAuthStorage,
) => ({
  clearAccessToken: () => {
    storage.removeItem(ACCESS_TOKEN_KEY);
  },
  clearPendingLogin: () => {
    storage.removeItem(CODE_VERIFIER_KEY);
    storage.removeItem(OAUTH_STATE_KEY);
  },
  clearReturnQuery: () => {
    storage.removeItem(RETURN_QUERY_KEY);
  },
  readAccessToken: () => storage.getItem(ACCESS_TOKEN_KEY),
  readPendingLogin: () => ({
    codeVerifier: storage.getItem(CODE_VERIFIER_KEY),
    state: storage.getItem(OAUTH_STATE_KEY),
  }),
  readReturnQuery: () => storage.getItem(RETURN_QUERY_KEY),
  savePendingLogin: (codeVerifier: string, state: string) => {
    storage.setItem(
      CODE_VERIFIER_KEY,
      codeVerifier,
    );
    storage.setItem(
      OAUTH_STATE_KEY,
      state,
    );
  },
  saveReturnQuery: (query: string) => {
    if (query === "") {
      storage.removeItem(RETURN_QUERY_KEY);
      return;
    }

    storage.setItem(
      RETURN_QUERY_KEY,
      query,
    );
  },
  writeAccessToken: (token: string) => {
    storage.setItem(
      ACCESS_TOKEN_KEY,
      token,
    );
  },
});

type OAuthSessionStorage = ReturnType<typeof createOAuthSessionStorage>;

export {
  createOAuthSessionStorage,
  type OAuthKeyValueStorage,
  type OAuthSessionStorage,
};
