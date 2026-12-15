import { cn } from "@mileszko-landing-page/ui/classNames";
import { ScrollUpButton } from "@radix-ui/react-select";
import { ChevronUp } from "lucide-react";

const SelectScrollUpButton = ({
  className,
  ...props
}: React.ComponentProps<typeof ScrollUpButton>) => {
  return (
    <ScrollUpButton
      className={
        cn(
          `
            flex cursor-default items-center justify-center py-1
            text-ink-muted
          `,
          className,
        )
      }
      {...props}
    >
      <ChevronUp
        aria-hidden="true"
        className="size-4"
        strokeWidth={2}
      />
    </ScrollUpButton>
  );
};

export { SelectScrollUpButton };
