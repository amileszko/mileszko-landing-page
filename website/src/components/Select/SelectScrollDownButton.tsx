import { cn } from "@mileszko-landing-page/ui/classNames";
import { ScrollDownButton } from "@radix-ui/react-select";
import { ChevronDown } from "lucide-react";

const SelectScrollDownButton = ({
  className,
  ...props
}: React.ComponentProps<typeof ScrollDownButton>) => {
  return (
    <ScrollDownButton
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
      <ChevronDown
        aria-hidden="true"
        className="size-4"
        strokeWidth={2}
      />
    </ScrollDownButton>
  );
};

export { SelectScrollDownButton };
