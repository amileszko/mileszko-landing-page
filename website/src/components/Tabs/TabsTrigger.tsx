import { Trigger } from "@radix-ui/react-tabs";
import { cn } from "@utils/classNameUtils";

const TabsTrigger = ({
  children,
  className,
  ...props
}: React.ComponentProps<typeof Trigger>) => (
  <Trigger
    className={
      cn(
        `
          -mb-px cursor-pointer border-b-2 border-transparent py-2.5
          text-sm font-medium whitespace-nowrap text-ink-muted transition-colors
          outline-none
          hover:text-ink
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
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

export { TabsTrigger };
