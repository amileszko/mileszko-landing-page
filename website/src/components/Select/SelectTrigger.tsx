import { Icon as SelectIcon, Trigger } from "@radix-ui/react-select";
import { cn } from "@utils/classNameUtils";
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
            flex items-center justify-between gap-4 rounded-sm
            border border-border-input bg-surface p-4 text-left
            text-sm text-ink transition-all duration-200 ease-in-out
            outline-none
            hover:border-brand
            focus:border-brand focus:outline-2 focus:outline-offset-2 focus:outline-brand
            disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-ink-muted
            aria-[invalid=true]:border-error
            data-[placeholder]:text-ink-muted
            data-[state=open]:border-brand
            md:p-6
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
