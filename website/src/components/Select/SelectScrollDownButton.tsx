import { cn } from "@mileszko-landing-page/ui/classNames";
import { ScrollDownButton } from "@radix-ui/react-select";
import { ChevronDown } from "lucide-react";

import { type SelectSurface, useSelectSurface } from "./SelectContext";

interface SelectScrollDownButtonProps
  extends React.ComponentProps<typeof ScrollDownButton> {
  surface?: SelectSurface
}

const SelectScrollDownButton = ({
  className,
  surface,
  ...props
}: SelectScrollDownButtonProps) => {
  const resolvedSurface = useSelectSurface(surface);

  return (
    <ScrollDownButton
      className={
        cn(
          "flex cursor-default items-center justify-center py-1",
          resolvedSurface === "cockpit" ?
            "text-cockpit-muted" :
            "text-ink-muted",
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

export { SelectScrollDownButton, type SelectScrollDownButtonProps };
