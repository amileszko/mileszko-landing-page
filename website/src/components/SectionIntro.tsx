import { cn } from "@mileszko-landing-page/ui/classNames";

import { H2, Kicker } from "./Header";
import { PrimaryParagraph } from "./Paragraph";

interface SectionIntroProps extends React.ComponentProps<"div"> {
  eyebrow?: string
  lead?: string
  title: string
}

const SectionIntro = ({
  className,
  eyebrow,
  lead,
  title,
  ...props
}: SectionIntroProps) => (
  <div
    className={cn("flex flex-col gap-4", className)}
    {...props}
  >
    <div className="flex flex-col gap-2">
      {eyebrow && <Kicker>{eyebrow}</Kicker>}
      <H2>{title}</H2>
    </div>
    {
      lead && (
        <PrimaryParagraph className="max-w-3xl text-ink-secondary">
          {lead}
        </PrimaryParagraph>
      )
    }
  </div>
);

export { SectionIntro, type SectionIntroProps };
