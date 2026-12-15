import { cn } from "@mileszko-landing-page/ui/classNames";
import { Icon as SelectIcon, Trigger } from "@radix-ui/react-select";
import { ChevronDown } from "lucide-react";

const SelectTrigger = ({
  children,
  className,
  ...props
}: React.ComponentProps<typeof Trigger>) => {
  return (
    <Trigger
      className={
        cn(
          `
            flex h-11 items-center justify-between gap-4
            rounded-sm border border-border-input bg-surface px-3.5
            py-2.5 text-left text-sm text-ink transition-colors
            duration-200 outline-none
            hover:border-ink
            focus-visible:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
            disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-ink-muted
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
          className="size-4 shrink-0 text-ink-muted"
          strokeWidth={2}
        />
      </SelectIcon>
    </Trigger>
  );
};

export { SelectTrigger };
