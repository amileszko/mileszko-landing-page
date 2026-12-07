import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  CockpitPanel,
  Content,
  CtaGroup,
  Grid,
  H1,
  H2,
  H3,
  H4,
  Kicker,
  LedgerCard,
  Link,
  MonoLabel,
  PrimaryParagraph,
  SecondaryParagraph,
  Section,
  Table,
  UnorderedList,
} from "@components";
import { cn } from "@utils/classNameUtils";
import { ChevronDown } from "lucide-react";
import { type JSX } from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import {
  getServicePublicPath,
  servicesCatalog,
} from "../../../constants/servicesCatalog";
import { trackBookCallClick } from "../../../utils/gtmUtils";

interface ClosingContent {
  description: string
  eyebrow: string
  primaryLabel: string
  secondaryLabel: string
  title: string
}

interface ComparisonContent {
  eyebrow: string
  headers: string[]
  lead: string
  rows: ComparisonRow[]
  scrollHint: string
  title: string
}

interface ComparisonRow {
  criterion: string
  freelancer: string
  senior: string
  softwareHouse: string
}

interface CtaCopy {
  description: string
  label: string
}

interface FaqContent {
  eyebrow: string
  items: FaqItemContent[]
  title: string
}

interface FaqItemContent {
  answer: string
  question: string
}

interface FitContent {
  declineItems: string[]
  declineTitle: string
  eyebrow: string
  fitItems: string[]
  fitTitle: string
  lead: string
  title: string
}

interface GuaranteeContent {
  description: string
  title: string
}

interface HeroContent {
  badge: string
  eyebrow: string
  lead: string
  primaryCta: CtaCopy
  secondaryCta: CtaCopy
  title: string
  trustBadges: string[]
}

interface PackagesContent {
  catalogName: string
  creditedBadge: string
  detailsLabel: string
  entryLabel: string
  eyebrow: string
  lead: string
  quoteLabel: string
  title: string
}

interface ProcessContent {
  eyebrow: string
  guarantees: {
    items: GuaranteeContent[]
    title: string
  }
  lead: string
  steps: StepContent[]
  title: string
}

interface SectionIntroProps {
  eyebrow: string
  lead?: string
  title: string
}

interface StepContent {
  description: string
  number: string
  title: string
}

const SectionIntro = ({
  eyebrow,
  lead,
  title,
}: SectionIntroProps) => (
  <div className="flex flex-col gap-4">
    <div className="flex flex-col gap-2">
      <Kicker>{eyebrow}</Kicker>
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

const Page = (): JSX.Element => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );

  const hero = t(
    "offer:sections.hero",
    { returnObjects: true },
  ) as HeroContent;
  const packages = t(
    "offer:sections.packages",
    { returnObjects: true },
  ) as PackagesContent;
  const comparison = t(
    "offer:sections.comparison",
    { returnObjects: true },
  ) as ComparisonContent;
  const process = t(
    "offer:sections.process",
    { returnObjects: true },
  ) as ProcessContent;
  const fit = t(
    "offer:sections.fit",
    { returnObjects: true },
  ) as FitContent;
  const faq = t(
    "offer:sections.faq",
    { returnObjects: true },
  ) as FaqContent;
  const closing = t(
    "offer:sections.closing",
    { returnObjects: true },
  ) as ClosingContent;

  return (
    <Content>
      <Section>
        <div className="flex w-full flex-col gap-6">
          <div className={
            `
              inline-flex w-fit max-w-full flex-wrap items-center
              gap-2 rounded-sm border border-border bg-surface
              px-3 py-1.5
            `
          }
          >
            <span className="inline-flex min-w-0 items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-1.5 size-1.5 shrink-0 rounded-full bg-success-500"
              />
              <MonoLabel className={
                `
                  min-w-0 tracking-normal text-ink-secondary
                  sm:tracking-wider
                `
              }
              >
                {hero.eyebrow}
              </MonoLabel>
            </span>
            <Badge tone="signal">{hero.badge}</Badge>
          </div>

          <H1 className="max-w-4xl">{hero.title}</H1>
          <PrimaryParagraph className="max-w-3xl text-base text-ink-secondary">
            {hero.lead}
          </PrimaryParagraph>

          <CtaGroup
            links={
              [
                {
                  description: hero.primaryCta.description,
                  href: t("paths:pricingConfigurator"),
                  label: hero.primaryCta.label,
                  variant: "primary",
                },
                {
                  description: hero.secondaryCta.description,
                  external: true,
                  href: t("paths:calendar"),
                  label: hero.secondaryCta.label,
                  variant: "secondary",
                },
              ]
            }
            size="lg"
          />

          <div className="flex flex-wrap gap-2">
            {
              hero.trustBadges.map(badge => (
                <Badge key={badge} tone="neutral">
                  {badge}
                </Badge>
              ))
            }
          </div>
        </div>
      </Section>

      <Section id="pakiety" surface="alt">
        <div className="flex w-full flex-col gap-8">
          <SectionIntro
            eyebrow={packages.eyebrow}
            lead={packages.lead}
            title={packages.title}
          />

          <div className={
            `
              grid w-full grid-cols-1 gap-4
              md:grid-cols-2
              lg:grid-cols-6
            `
          }
          >
            {
              servicesCatalog.map((service, index) => (
                <LedgerCard
                  className={
                    cn(
                      index < 3 ? "lg:col-span-2" : "lg:col-span-3",
                      "scroll-mt-24",
                    )
                  }
                  footer={
                    (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span>{service.priceFromLabel}</span>
                        <Link
                          className="text-xs"
                          href={`${t("paths:pricingConfigurator")}?t=${service.id}`}
                          variant="cta-link"
                        >
                          {packages.quoteLabel}
                        </Link>
                      </div>
                    )
                  }
                  highlight={index === 0}
                  id={`mod-${service.id}`}
                  key={service.id}
                  meta={`${service.module} // ${service.primaryTimeline}`}
                >
                  <div className="flex h-full flex-col gap-4">
                    <H4>{service.name}</H4>
                    <SecondaryParagraph>
                      {service.description}
                    </SecondaryParagraph>

                    <div className="rounded-sm border border-border bg-surface-muted p-3.5">
                      <MonoLabel>{packages.entryLabel}</MonoLabel>
                      <div className={
                        `
                          mt-1 flex flex-wrap items-baseline justify-between
                          gap-x-3 gap-y-1
                        `
                      }
                      >
                        <span className="text-sm font-semibold text-ink">
                          {service.entryTier.name}
                        </span>
                        <span className="font-mono text-sm font-semibold text-brand">
                          {service.entryTier.priceLabel}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-ink-muted">
                        {service.entryTier.timeline}
                      </p>
                      {
                        service.entryTier.creditedOnProceed && (
                          <Badge className="mt-2" tone="signal">
                            {packages.creditedBadge}
                          </Badge>
                        )
                      }
                    </div>

                    <div className="
                      flex flex-col gap-1.5 border-y border-border
                      py-2.5
                    "
                    >
                      {
                        service.tiers.map(tier => (
                          <div
                            className="flex items-baseline justify-between gap-3"
                            key={tier.id}
                          >
                            <div className="flex flex-col gap-0.5">
                              <span className="text-xs font-medium text-ink-secondary">
                                {tier.name}
                              </span>
                              <span className="font-mono text-xs text-ink-muted">
                                {tier.timeline}
                              </span>
                            </div>
                            <span className={
                              `
                                shrink-0 font-mono text-xs font-semibold whitespace-nowrap
                                text-ink
                              `
                            }
                            >
                              {tier.priceLabel}
                            </span>
                          </div>
                        ))
                      }
                    </div>

                    <div className="flex-1">
                      <UnorderedList
                        items={service.deliverables}
                        list="checkmark"
                        variant="secondary"
                      />
                    </div>

                    <Link
                      className="w-fit"
                      href={getServicePublicPath(service)}
                      variant="cta-link"
                    >
                      {packages.detailsLabel}
                    </Link>
                  </div>
                </LedgerCard>
              ))
            }
          </div>
        </div>
      </Section>

      <Section id="porownanie">
        <div className="flex w-full flex-col gap-8">
          <SectionIntro
            eyebrow={comparison.eyebrow}
            lead={comparison.lead}
            title={comparison.title}
          />

          <Table
            caption={comparison.title}
            headers={comparison.headers}
            highlightLastColumn
            rows={
              comparison.rows.map(row => [
                row.criterion,
                row.softwareHouse,
                row.freelancer,
                row.senior,
              ])
            }
            scrollHint={comparison.scrollHint}
          />
        </div>
      </Section>

      <Section id="jak-pracuje" surface="alt">
        <div className="flex w-full flex-col gap-10">
          <SectionIntro
            eyebrow={process.eyebrow}
            lead={process.lead}
            title={process.title}
          />

          <Grid columns={4} gap="loose">
            {
              process.steps.map(step => (
                <LedgerCard key={step.number}>
                  <div className="flex flex-col gap-3">
                    <span className="font-mono text-h3 font-semibold text-brand">
                      {step.number}
                    </span>
                    <H4>{step.title}</H4>
                    <SecondaryParagraph>{step.description}</SecondaryParagraph>
                  </div>
                </LedgerCard>
              ))
            }
          </Grid>

          <div className="flex flex-col gap-4">
            <H3>{process.guarantees.title}</H3>
            <Grid columns={3} gap="loose">
              {
                process.guarantees.items.map(item => (
                  <LedgerCard key={item.title}>
                    <div className="flex flex-col gap-2">
                      <H4>{item.title}</H4>
                      <SecondaryParagraph>
                        {item.description}
                      </SecondaryParagraph>
                    </div>
                  </LedgerCard>
                ))
              }
            </Grid>
          </div>
        </div>
      </Section>

      <Section id="dopasowanie">
        <div className="flex w-full flex-col gap-8">
          <SectionIntro
            eyebrow={fit.eyebrow}
            lead={fit.lead}
            title={fit.title}
          />

          <Grid columns={2} gap="loose">
            <LedgerCard>
              <div className="flex flex-col gap-4">
                <H3>{fit.fitTitle}</H3>
                <UnorderedList
                  items={fit.fitItems}
                  list="checkmark"
                  variant="secondary"
                />
              </div>
            </LedgerCard>
            <LedgerCard>
              <div className="flex flex-col gap-4">
                <H3>{fit.declineTitle}</H3>
                <UnorderedList
                  items={fit.declineItems}
                  list="cross"
                  variant="secondary"
                />
              </div>
            </LedgerCard>
          </Grid>
        </div>
      </Section>

      <Section id="faq" surface="alt">
        <div className="flex w-full flex-col gap-8">
          <SectionIntro
            eyebrow={faq.eyebrow}
            title={faq.title}
          />

          <Accordion>
            {
              faq.items.map((item, index) => (
                <AccordionItem
                  className="border-b border-border"
                  key={item.question}
                  value={`faq-${index}`}
                >
                  <AccordionTrigger className={
                    `
                      group flex w-full items-center justify-between
                      gap-4 py-4 text-left font-heading text-h4
                      font-semibold text-ink transition-colors
                      hover:text-brand
                      focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
                    `
                  }
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className={
                        `
                          size-4 shrink-0 text-ink-muted transition-transform
                          group-data-[state=open]:rotate-180
                        `
                      }
                      strokeWidth={2}
                    />
                  </AccordionTrigger>
                  <AccordionContent className="pb-4 text-sm text-ink-secondary">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))
            }
          </Accordion>
        </div>
      </Section>

      <Section>
        <CockpitPanel tab={closing.eyebrow}>
          <div className="
            grid gap-8
            lg:grid-cols-[1fr_auto] lg:items-center
          "
          >
            <div className="flex flex-col gap-6">
              <H2 className="max-w-2xl text-cockpit-ink">{closing.title}</H2>
              <p className="max-w-xl text-base text-cockpit-muted">
                {closing.description}
              </p>
            </div>
            <div className={
              `
                flex flex-col gap-3
                sm:flex-row
                lg:flex-col
                xl:flex-row
              `
            }
            >
              <Link
                className="
                  w-full
                  sm:w-auto
                "
                href={t("paths:pricingConfigurator")}
                size="lg"
                variant="cta-primary"
              >
                {closing.primaryLabel}
              </Link>
              <Link
                className="
                  w-full
                  sm:w-auto
                "
                href={t("paths:calendar")}
                onClick={
                  () => {
                    trackBookCallClick("offer-closing");
                  }
                }
                rel="noopener noreferrer"
                size="lg"
                target="_blank"
                variant="cta-cockpit-secondary"
              >
                {closing.secondaryLabel}
              </Link>
            </div>
          </div>
        </CockpitPanel>
      </Section>
    </Content>
  );
};

export default Page;
