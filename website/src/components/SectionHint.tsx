import { cn } from "@utils/classNameUtils";

import { PrimaryParagraph } from "./Paragraph";

const SectionHint = ({
  children,
  className,
  ...props
}: React.ComponentProps<typeof PrimaryParagraph>) => {
  return (
    <PrimaryParagraph
      className={
        cn(
          "w-full border-l-2 border-l-brand pl-4 text-ink-secondary",
          className,
        )
      }
      {...props}
    >
      {children}
    </PrimaryParagraph>
  );
};

export { SectionHint };
