import { Trigger } from "@radix-ui/react-tabs";
import { cn } from "@utils/classNameUtils";

import { type TabsListVariant } from "./TabsList";

interface TabsTriggerProps extends React.ComponentProps<typeof Trigger> {
  variant?: TabsListVariant
}

const TabsTrigger = ({
  children,
  className,
  variant = "underline",
  ...props
}: TabsTriggerProps) => (
  <Trigger
    className={
      cn(
        `
          cursor-pointer transition-colors outline-none
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
        `,
        variant === "pills" ?
          `
            rounded-sm border border-border bg-surface px-3.5
            py-2 text-left text-xs font-medium whitespace-normal
            text-ink-secondary
            hover:border-border-strong hover:text-ink
            data-[state=active]:border-brand data-[state=active]:bg-brand-soft data-[state=active]:font-semibold data-[state=active]:text-brand
            sm:text-sm
          ` :
          `
            -mb-px border-b-2 border-transparent py-2.5 text-sm
            font-medium whitespace-nowrap text-ink-muted
            hover:text-ink
            data-[state=active]:border-brand data-[state=active]:font-semibold data-[state=active]:text-brand
          `,
        className,
      )
    }
    {...props}
  >
    {children}
  </Trigger>
);

export { TabsTrigger, type TabsTriggerProps };
