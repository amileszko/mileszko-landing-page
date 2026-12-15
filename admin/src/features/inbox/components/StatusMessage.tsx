import { type JSX } from "react";

interface StatusMessageProps {
  children: string
  testId: string
}

const StatusMessage = ({
  children,
  testId,
}: StatusMessageProps): JSX.Element => (
  <p
    aria-live="polite"
    className="text-sm text-ink-muted"
    data-testid={testId}
    role="status"
  >
    {children}
  </p>
);

export { StatusMessage };
