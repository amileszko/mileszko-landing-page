import { cn } from "@mileszko-landing-page/ui/classNames";
import { Header, Trigger } from "@radix-ui/react-accordion";

const AccordionTrigger = ({
  children,
  className,
  ...props
}: React.ComponentProps<typeof Trigger>) => (
  <Header className="flex">
    <Trigger className={cn(className)} {...props}>
      {children}
    </Trigger>
  </Header>
);

export { AccordionTrigger };
