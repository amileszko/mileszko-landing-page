import { Button } from "@mileszko-landing-page/ui";
import { type JSX } from "react";

import { useAuth } from "../authContext";

interface LoginRetryProps {
  message: string
  retryLabel: string
}

const LoginRetry = ({
  message,
  retryLabel,
}: LoginRetryProps): JSX.Element => {
  const { retryLogin } = useAuth();

  return (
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
        onClick={
          () => {
            void retryLogin();
          }
        }
        size="sm"
        type="button"
        variant="cta-secondary"
      >
        {retryLabel}
      </Button>
    </div>
  );
};

export { LoginRetry };
