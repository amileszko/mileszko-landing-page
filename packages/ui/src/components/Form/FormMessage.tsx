import { cn } from "@mileszko-landing-page/ui/classNames";
import { CircleAlert, CircleCheck, Info } from "lucide-react";

import { useFormField } from "./hooks/useFormField";

const FormMessage = ({
  children,
  className,
  ...props
}: React.ComponentProps<"p">) => {
  const {
    error,
    formMessageId,
    isDirty,
    successState,
  } = useFormField();
  const body = error ? error.message : children;

  if (!body) {
    return;
  }

  return (
    <div className="flex flex-row items-center gap-1">
      {
        error && (
          <CircleAlert
            aria-hidden="true"
            className="size-3 shrink-0 text-error"
            strokeWidth={2}
          />
        )
      }
      {
        !error && successState && isDirty && (
          <CircleCheck
            aria-hidden="true"
            className="size-3 shrink-0 text-success"
            strokeWidth={2}
          />
        )
      }
      {
        !error && (!successState || !isDirty) && (
          <Info
            aria-hidden="true"
            className="size-3 shrink-0 text-ink-muted"
            strokeWidth={2}
          />
        )
      }
      <p
        className={
          cn(
            "text-[0.75rem]/[0.75rem] text-ink-secondary",
            className,
          )
        }
        id={formMessageId}
        {...props}
      >
        {body}
      </p>
    </div>
  );
};

export { FormMessage };
