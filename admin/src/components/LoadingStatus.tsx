import { type JSX } from "react";

interface LoadingStatusProps {
  message: string
}

const LoadingStatus = ({ message }: LoadingStatusProps): JSX.Element => (
  <p
    aria-live="polite"
    data-testid="auth-status"
    role="status"
  >
    {message}
  </p>
);

export { LoadingStatus };
