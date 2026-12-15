import { cn } from "@mileszko-landing-page/ui/classNames";
import { Item, ItemIndicator, ItemText } from "@radix-ui/react-select";
import { Check } from "lucide-react";

const SelectItem = ({
  children,
  className,
  ...props
}: React.ComponentProps<typeof Item>) => {
  return (
    <Item
      className={
        cn(
          `
            flex cursor-pointer items-center justify-between gap-4
            rounded-sm px-3 py-2 text-sm text-ink-secondary
            transition-colors duration-200 outline-none
            data-[disabled]:cursor-not-allowed data-[disabled]:text-ink-muted
            data-[highlighted]:bg-surface-muted data-[highlighted]:text-ink
            data-[state=checked]:font-medium data-[state=checked]:text-ink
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
          className="size-4 shrink-0 text-brand"
          strokeWidth={2}
        />
      </ItemIndicator>
    </Item>
  );
};

export { SelectItem };
