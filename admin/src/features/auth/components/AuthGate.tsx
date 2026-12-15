import { Button } from "@mileszko-landing-page/ui";
import { type JSX, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { LoadingStatus } from "../../../components/LoadingStatus";
import { useAuth } from "../authContext";
import { LoginRetry } from "./LoginRetry";

interface AuthGateProps {
  children: ReactNode
}

interface ConfigErrorStatusProps {
  message: string
  onRetry: () => void
  retryLabel: string
}

const ConfigErrorStatus = ({
  message,
  onRetry,
  retryLabel,
}: ConfigErrorStatusProps): JSX.Element => (
  <div className="
    flex flex-col items-start gap-3 p-4
    md:p-6
  "
  >
    <p
      aria-live="polite"
      data-testid="list-status"
      role="status"
    >
      {message}
    </p>
    <Button
      onClick={onRetry}
      size="sm"
      type="button"
      variant="cta-secondary"
    >
      {retryLabel}
    </Button>
  </div>
);

const AuthGate = ({ children }: AuthGateProps): JSX.Element => {
  const { retryLoginConfig, state } = useAuth();
  const { t } = useTranslation();

  if (state.kind === "authenticated") {
    return <>{children}</>;
  }

  if (state.kind === "loginError") {
    const messageKey = state.reason === "verifierMissing" ?
      "auth:loginVerifierMissing" :
      "auth:loginFailed";

    return (
      <LoginRetry
        message={t(messageKey)}
        retryLabel={t("auth:loginRetry")}
      />
    );
  }

  if (state.kind === "configError") {
    return (
      <ConfigErrorStatus
        message={t("auth:loginConfigError")}
        onRetry={retryLoginConfig}
        retryLabel={t("auth:loginRetry")}
      />
    );
  }

  if (state.kind === "loading") {
    return <LoadingStatus message={t("common:loading")} />;
  }

  const messageKey = state.reason === "sessionExpired" ?
    "auth:sessionExpired" :
    "common:loading";

  return <LoadingStatus message={t(messageKey)} />;
};

export { AuthGate };
