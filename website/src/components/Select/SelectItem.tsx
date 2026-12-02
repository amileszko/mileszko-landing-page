import { Item, ItemIndicator, ItemText } from "@radix-ui/react-select";
import { cn } from "@utils/classNameUtils";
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
            group flex cursor-pointer items-center justify-between
            gap-4 px-4 py-3 text-ink-secondary transition-all
            duration-200 ease-in-out outline-none
            group-data-[state=checked]:text-ink
            first:pt-5
            last:pb-5
            hover:text-ink
            focus:text-ink
            data-[disabled]:cursor-not-allowed data-[disabled]:text-ink-muted
            md:px-6 md:py-4
            first:md:pt-6
            last:md:pb-6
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
