import { cn } from "@mileszko-landing-page/ui/classNames";
import { Trigger } from "@radix-ui/react-tabs";

import { filterPillVariants } from "../FilterPill";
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
          cn(
            filterPillVariants(),
            "data-[state=active]:border-brand data-[state=active]:bg-brand-soft data-[state=active]:font-semibold data-[state=active]:text-brand",
          ) :
          `
            -mb-px inline-flex items-center justify-center border-b-2
            border-transparent py-2.5 text-center text-sm font-medium
            text-ink-muted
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
