import { createContext, use } from "react";

import { type AuthState } from "./authFlow";

interface AuthContextValue {
  handleUnauthorized: () => Promise<void>
  logout: () => void
  retryLogin: () => Promise<void>
  retryLoginConfig: () => void
  state: AuthState
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const useAuth = (): AuthContextValue => {
  const value = use(AuthContext);

  if (!value) {
    throw new Error("useAuth must be used within AuthProvider.");
  }

  return value;
};

export { AuthContext, type AuthContextValue, useAuth };
