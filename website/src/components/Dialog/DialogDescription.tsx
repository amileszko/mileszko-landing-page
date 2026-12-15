import { cn } from "@mileszko-landing-page/ui/classNames";
import { Description } from "@radix-ui/react-dialog";

import { PrimaryParagraph } from "../Paragraph";

const DialogDescription = ({
  children,
  className,
  ...props
}: React.ComponentProps<typeof Description>) => (
  <Description className={cn(className)} {...props} asChild>
    <PrimaryParagraph>{children}</PrimaryParagraph>
  </Description>
);

export { DialogDescription };
