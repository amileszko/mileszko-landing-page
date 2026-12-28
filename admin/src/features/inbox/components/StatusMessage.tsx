import { cn } from "@mileszko-landing-page/ui/classNames";
import { type JSX } from "react";

interface StatusMessageProps {
  children: string
  className?: string
  testId: string
  tone?: StatusTone
}

type StatusTone = "default" | "error" | "success";

const toneClassNames: Record<StatusTone, string> = {
  default: "text-ink-muted",
  error: "rounded-sm border border-error-200 bg-error-50 px-3 py-2 text-error-700",
  success: "rounded-sm border border-success-200 bg-success-50 px-3 py-2 text-success-700",
};

const StatusMessage = ({
  children,
  className,
  testId,
  tone = "default",
}: StatusMessageProps): JSX.Element => (
  <p
    aria-live="polite"
    className={
      cn(
        "text-sm",
        children ? toneClassNames[tone] : "text-ink-muted",
        className,
      )
    }
    data-testid={testId}
    role="status"
  >
    {children}
  </p>
);

export { StatusMessage, type StatusTone };
