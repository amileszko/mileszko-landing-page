import { cn } from "@mileszko-landing-page/ui/classNames";

import { ActionLabel } from "../ActionLabel";
import { LedgerCard } from "../Card";
import { H4, MonoLabel } from "../Header";
import { Link } from "../Link";
import { SecondaryParagraph } from "../Paragraph";
import { Section } from "../Section";
import { SectionIntro } from "../SectionIntro";

interface ServiceGuideLink {
  category: string
  description: string
  href: string
  linkLabel: string
  readingTime: string
  title: string
}

interface ServiceRelatedGuidesStripProps {
  allHref?: string
  allLabel?: string
  className?: string
  eyebrow?: string
  items: ServiceGuideLink[]
  lead?: string
  surface?: "alt" | "default"
  title: string
}

const ServiceRelatedGuidesStrip = ({
  allHref,
  allLabel,
  className,
  eyebrow,
  items,
  lead,
  surface,
  title,
}: ServiceRelatedGuidesStripProps) => (
  <Section
    className={cn("", className)}
    density="compact"
    surface={surface}
  >
    <div className="flex w-full flex-col gap-6">
      <SectionIntro
        eyebrow={eyebrow}
        lead={lead}
        title={title}
      />
      <div className="
        grid gap-4
        md:grid-cols-3
      "
      >
        {
          items.map(item => (
            <LedgerCard key={item.title}>
              <div className="flex h-full flex-col gap-3">
                <MonoLabel>
                  {item.category}
                  {" // "}
                  {item.readingTime}
                </MonoLabel>
                <H4>{item.title}</H4>
                <SecondaryParagraph>{item.description}</SecondaryParagraph>
                <Link
                  className="mt-auto w-fit"
                  href={item.href}
                  variant="cta-link"
                >
                  <ActionLabel>{item.linkLabel}</ActionLabel>
                </Link>
              </div>
            </LedgerCard>
          ))
        }
      </div>
      {
        allHref && allLabel && (
          <Link
            className="w-fit"
            href={allHref}
            variant="cta-link"
          >
            <ActionLabel>{allLabel}</ActionLabel>
          </Link>
        )
      }
    </div>
  </Section>
);

export {
  type ServiceGuideLink,
  ServiceRelatedGuidesStrip,
  type ServiceRelatedGuidesStripProps,
};
