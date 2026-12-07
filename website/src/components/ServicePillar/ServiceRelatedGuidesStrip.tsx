import { cn } from "@utils/classNameUtils";

import { LedgerCard } from "../Card";
import { H2, H4 } from "../Header";
import { Link } from "../Link";
import { SecondaryParagraph } from "../Paragraph";
import { Section } from "../Section";

interface ServiceGuideLink {
  description: string
  href: string
  linkLabel: string
  title: string
}

interface ServiceRelatedGuidesStripProps {
  className?: string
  items: ServiceGuideLink[]
  lead?: string
  title: string
}

const ServiceRelatedGuidesStrip = ({
  className,
  items,
  lead,
  title,
}: ServiceRelatedGuidesStripProps) => (
  <Section
    className={cn("", className)}
    density="compact"
  >
    <div className="flex w-full flex-col gap-6">
      <div className="flex max-w-3xl flex-col gap-3">
        <H2>{title}</H2>
        {
          lead && (
            <SecondaryParagraph>
              {lead}
            </SecondaryParagraph>
          )
        }
      </div>
      <div className="
        grid gap-4
        md:grid-cols-3
      "
      >
        {
          items.map(item => (
            <LedgerCard key={item.title}>
              <div className="flex h-full flex-col gap-3">
                <H4>{item.title}</H4>
                <SecondaryParagraph>{item.description}</SecondaryParagraph>
                <Link
                  className="mt-auto w-fit"
                  href={item.href}
                  variant="cta-link"
                >
                  {item.linkLabel}
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </LedgerCard>
          ))
        }
      </div>
    </div>
  </Section>
);

export {
  type ServiceGuideLink,
  ServiceRelatedGuidesStrip,
  type ServiceRelatedGuidesStripProps,
};
