import { cn } from "@mileszko-landing-page/ui/classNames";
import { ScrollUpButton } from "@radix-ui/react-select";
import { ChevronUp } from "lucide-react";

import { type SelectSurface, useSelectSurface } from "./SelectContext";

interface SelectScrollUpButtonProps
  extends React.ComponentProps<typeof ScrollUpButton> {
  surface?: SelectSurface
}

const SelectScrollUpButton = ({
  className,
  surface,
  ...props
}: SelectScrollUpButtonProps) => {
  const resolvedSurface = useSelectSurface(surface);

  return (
    <ScrollUpButton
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
      <ChevronUp
        aria-hidden="true"
        className="size-4"
        strokeWidth={2}
      />
    </ScrollUpButton>
  );
};

export { SelectScrollUpButton, type SelectScrollUpButtonProps };
