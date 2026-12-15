import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useLoginConfigQuery } from "./api/useLoginConfigQuery";
import { AuthContext } from "./authContext";
import {
  type AuthState,
  completeAuthentication,
  logout as leaveAdminSession,
  redirectToLogin,
  redirectUnauthorizedSession,
  runRedirectOnce,
} from "./authFlow";
import { browserNavigation } from "./browserNavigation";
import { createOAuthSessionStorage } from "./oauthSessionStorage";

const authStorage = createOAuthSessionStorage();

interface AuthProviderProps {
  children: ReactNode
}

const AuthProvider = ({ children }: AuthProviderProps) => {
  const loginConfigQuery = useLoginConfigQuery();
  const hasStartedRef = useRef(false);
  const isRedirectingRef = useRef(false);
  const [bootState, setBootState] = useState<AuthState | undefined>(undefined);
  const loginConfig = loginConfigQuery.data;
  const state = useMemo<AuthState>(
    () => loginConfigQuery.isError ?
      { kind: "configError" } :
      bootState ?? { kind: "loading" },
    [
      bootState,
      loginConfigQuery.isError,
    ],
  );

  const showLoginError = useCallback(() => {
    browserNavigation.replacePath("/");
    setBootState({
      kind: "loginError",
      reason: "loginFailed",
    });
  }, []);

  const retryLogin = useCallback(async () => {
    if (!loginConfig) {
      return;
    }

    try {
      await runRedirectOnce(
        isRedirectingRef,
        async () => {
          setBootState({
            kind: "redirecting",
            reason: "loading",
          });
          await redirectToLogin({
            clientId: loginConfig.clientId,
            cognitoDomain: loginConfig.cognitoDomain,
            navigation: browserNavigation,
            storage: authStorage,
          });
        },
      );
    }
    catch {
      showLoginError();
    }
  }, [
    loginConfig,
    showLoginError,
  ]);

  const handleUnauthorized = useCallback(async () => {
    if (!loginConfig) {
      authStorage.clearAccessToken();
      browserNavigation.reload();
      return;
    }

    try {
      await runRedirectOnce(
        isRedirectingRef,
        async () => {
          setBootState({
            kind: "redirecting",
            reason: "sessionExpired",
          });
          await redirectUnauthorizedSession({
            clientId: loginConfig.clientId,
            cognitoDomain: loginConfig.cognitoDomain,
            navigation: browserNavigation,
            storage: authStorage,
          });
        },
      );
    }
    catch {
      showLoginError();
    }
  }, [
    loginConfig,
    showLoginError,
  ]);

  const logout = useCallback(() => {
    leaveAdminSession({
      clientId: loginConfig?.clientId,
      cognitoDomain: loginConfig?.cognitoDomain,
      navigation: browserNavigation,
      storage: authStorage,
    });
  }, [loginConfig]);

  const { refetch: refetchLoginConfig } = loginConfigQuery;
  const retryLoginConfig = useCallback(() => {
    void refetchLoginConfig();
  }, [refetchLoginConfig]);

  useEffect(() => {
    if (!loginConfig || hasStartedRef.current) {
      return;
    }

    // StrictMode runs this effect twice in development. The ref keeps one boot.
    hasStartedRef.current = true;

    const boot = async () => {
      try {
        const nextState = await completeAuthentication({
          clientId: loginConfig.clientId,
          cognitoDomain: loginConfig.cognitoDomain,
          navigation: browserNavigation,
          storage: authStorage,
        });

        if (nextState.kind === "redirecting") {
          setBootState(nextState);
          await runRedirectOnce(
            isRedirectingRef,
            async () => {
              await redirectToLogin({
                clientId: loginConfig.clientId,
                cognitoDomain: loginConfig.cognitoDomain,
                navigation: browserNavigation,
                storage: authStorage,
              });
            },
          );
          return;
        }

        setBootState(nextState);
      }
      catch {
        showLoginError();
      }
    };

    void boot();
  }, [
    loginConfig,
    showLoginError,
  ]);

  const value = useMemo(
    () => ({
      handleUnauthorized,
      logout,
      retryLogin,
      retryLoginConfig,
      state,
    }),
    [
      handleUnauthorized,
      logout,
      retryLogin,
      retryLoginConfig,
      state,
    ],
  );

  return (
    <AuthContext value={value}>
      {children}
    </AuthContext>
  );
};

export { AuthProvider };
