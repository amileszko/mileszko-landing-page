import { cn } from "@mileszko-landing-page/ui/classNames";
import { Item, ItemIndicator, ItemText } from "@radix-ui/react-select";
import { Check } from "lucide-react";

import { type SelectSurface, useSelectSurface } from "./SelectContext";

interface SelectItemProps extends React.ComponentProps<typeof Item> {
  surface?: SelectSurface
}

const SelectItem = ({
  children,
  className,
  surface,
  ...props
}: SelectItemProps) => {
  const resolvedSurface = useSelectSurface(surface);
  const isCockpit = resolvedSurface === "cockpit";

  return (
    <Item
      className={
        cn(
          `
            flex cursor-pointer items-center justify-between gap-4
            rounded-sm px-3 py-2 text-left text-sm
            leading-snug transition-colors duration-150 outline-none
            data-[disabled]:cursor-not-allowed
            data-[state=checked]:font-medium
          `,
          isCockpit ?
            `
              text-cockpit-muted
              data-[disabled]:opacity-50
              data-[highlighted]:bg-cockpit data-[highlighted]:text-cockpit-ink
              data-[state=checked]:text-cockpit-ink
            ` :
            `
              text-ink-secondary
              data-[disabled]:text-ink-muted
              data-[highlighted]:bg-surface-muted data-[highlighted]:text-ink
              data-[state=checked]:text-ink
            `,
          className,
        )
      }
      {...props}
    >
      <ItemText>{children}</ItemText>
      <ItemIndicator>
        <Check
          aria-hidden="true"
          className={
            cn(
              "size-4 shrink-0",
              isCockpit ? "text-brand-bright" : "text-brand",
            )
          }
          strokeWidth={2}
        />
      </ItemIndicator>
    </Item>
  );
};

export { SelectItem, type SelectItemProps };
