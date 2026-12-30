import { cn } from "@mileszko-landing-page/ui/classNames";
import { Icon as SelectIcon, Trigger } from "@radix-ui/react-select";
import { ChevronDown } from "lucide-react";

import { type SelectSurface, useSelectSurface } from "./SelectContext";

interface SelectTriggerProps extends React.ComponentProps<typeof Trigger> {
  surface?: SelectSurface
}

const SelectTrigger = ({
  children,
  className,
  surface,
  ...props
}: SelectTriggerProps) => {
  const resolvedSurface = useSelectSurface(surface);
  const isCockpit = resolvedSurface === "cockpit";

  return (
    <Trigger
      className={
        cn(
          `
            flex h-11 w-full items-center justify-between
            gap-3 rounded-sm border px-3.5 py-2.5
            text-left text-sm transition-colors duration-200 outline-none
            focus-visible:outline-2 focus-visible:outline-offset-2
            disabled:cursor-not-allowed
            [&>span]:min-w-0 [&>span]:truncate
          `,
          isCockpit ?
            `
              border-cockpit-border bg-cockpit-card text-cockpit-ink
              hover:border-brand-bright
              focus-visible:border-brand-bright focus-visible:outline-brand-bright
              disabled:opacity-60
              aria-[invalid=true]:border-error-400
              data-[placeholder]:text-cockpit-muted
              data-[state=open]:border-brand-bright
            ` :
            `
              border-border-input bg-surface text-ink
              hover:border-ink
              focus-visible:border-brand focus-visible:outline-brand
              disabled:border-border disabled:bg-surface-muted disabled:text-ink-muted
              aria-[invalid=true]:border-error
              data-[placeholder]:text-ink-muted
              data-[state=open]:border-brand
            `,
          className,
        )
      }
      {...props}
    >
      {children}
      <SelectIcon asChild>
        <ChevronDown
          aria-hidden="true"
          className={
            cn(
              "size-4 shrink-0",
              isCockpit ? "text-cockpit-muted" : "text-ink-muted",
            )
          }
          strokeWidth={2}
        />
      </SelectIcon>
    </Trigger>
  );
};

export { SelectTrigger, type SelectTriggerProps };
