import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  CockpitPanel,
  Content,
  CtaGroup,
  H1,
  H2,
  H3,
  H4,
  HeroCockpitCard,
  LedgerCard,
  Link,
  MonoLabel,
  PrimaryParagraph,
  SecondaryParagraph,
  Section,
  VerifiedRecommendationsStrip,
  VideoTeaser,
} from "@components";
import { Tabs } from "@components/Tabs/Tabs";
import { TabsContent } from "@components/Tabs/TabsContent";
import { TabsList } from "@components/Tabs/TabsList";
import { TabsTrigger } from "@components/Tabs/TabsTrigger";
import { ChevronDown } from "lucide-react";
import { type JSX } from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import {
  getServicePublicPath,
  type ServiceDefinition,
  type ServiceId,
  servicesCatalog,
} from "../../../constants/servicesCatalog";
import { trackBookCallClick } from "../../../utils/gtmUtils";

interface CaseItem {
  category: string
  effect: string
  problem: string
  role: string
  solution: string
  title: string
}

interface CasesContent {
  effectLabel: string
  industries: string[]
  industriesTitle: string
  items: CaseItem[]
  lead: string
  linkLabel: string
  portfolioLabel: string
  problemLabel: string
  solutionLabel: string
  title: string
}

interface ClosingContent {
  actions: {
    ctaLabel: string
    description: string
    eyebrow: string
    target: "calendar" | "configurator" | "contact"
    title: string
  }[]
  eyebrow: string
  title: string
}

interface DirectContent {
  comparisonLinkLabel: string
  guarantees: { description: string, title: string }[]
  lead: string
  recommendations: React.ComponentProps<typeof VerifiedRecommendationsStrip> & {
    linkedinLabel: string
  }
  title: string
  videoDescription: string
  videoLinkLabel: string
  videoTitle: string
}

interface FaqContent {
  items: { answer: string, question: string }[]
  title: string
}

interface GuidesContent {
  allLabel: string
  items: { description: string, title: string }[]
  lead: string
  linkLabel: string
  title: string
}

interface HeroContent {
  cockpit: React.ComponentProps<typeof HeroCockpitCard>["copy"]
  kicker: string
  lead: string
  metrics: { label: string, value: string }[]
  primaryCta: { description: string, label: string }
  secondaryCta: { description: string, label: string }
  title: string
}

interface HomeContent {
  cases: CasesContent
  closing: ClosingContent
  direct: DirectContent
  faq: FaqContent
  guides: GuidesContent
  hero: HeroContent
  pillars: PillarContent
}

interface PillarContent {
  configureLabel: string
  detailsLabel: string
  lead: string
  tabs: { id: string, label: string }[]
  title: string
}

const PILLAR_FILTERS: Record<string, ServiceId[]> = {
  ai: ["ai", "advisory"],
  all: servicesCatalog.map(service => service.id),
  build: ["mvp", "ai"],
  cost: ["audit", "advisory"],
  rescue: ["rescue", "audit"],
};

const GUIDE_ARTICLE_IDS = [
  "koszt-aplikacji-mvp",
  "wdrozenie-ai-rag-rodo",
  "aplikacja-po-ai-produkcja",
] as const;

const getClosingHref = (
  target: ClosingContent["actions"][number]["target"],
  calendar: string,
): string => {
  if (target === "configurator") {
    return "/wycena";
  }

  if (target === "contact") {
    return "/kontakt";
  }

  return calendar;
};

const SectionIntro = ({
  lead,
  title,
}: {
  lead?: string
  title: string
}) => (
  <div className="flex max-w-3xl flex-col gap-3">
    <H2>{title}</H2>
    {
      lead && (
        <PrimaryParagraph className="text-ink-secondary">
          {lead}
        </PrimaryParagraph>
      )
    }
  </div>
);

const getFilteredServices = (filterId: string): ServiceDefinition[] => {
  const ids = PILLAR_FILTERS[filterId] ?? PILLAR_FILTERS.all;

  return servicesCatalog.filter(service => ids.includes(service.id));
};

const PillarCard = ({
  accreditedLabel,
  configureLabel,
  detailsLabel,
  floorLabel,
  safeStartLabel,
  service,
}: {
  accreditedLabel: string
  configureLabel: string
  detailsLabel: string
  floorLabel: string
  safeStartLabel: string
  service: ServiceDefinition
}) => (
  <LedgerCard
    className="h-full"
    meta={`${service.module} // ${service.primaryTimeline}`}
  >
    <div className="flex h-full flex-col gap-4">
      <div className="flex flex-col gap-2">
        <H3 className="text-h4">{service.name}</H3>
        <SecondaryParagraph>{service.description}</SecondaryParagraph>
      </div>

      <div className="
        mt-auto flex flex-col gap-3 border-t
        border-dashed border-border pt-4
      "
      >
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-xs text-ink-muted">{floorLabel}</span>
          <span className="
            text-right font-mono text-xs font-semibold whitespace-nowrap
            text-ink
          "
          >
            {service.priceFromLabel}
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs text-ink-muted">{safeStartLabel}</span>
          <span className="text-sm text-ink">
            {service.entryTier.name}
            {" — "}
            <span className="font-mono text-xs whitespace-nowrap text-ink-secondary">
              {service.entryTier.priceLabel}
            </span>
          </span>
          {
            service.entryTier.creditedOnProceed && (
              <Badge
                className="mt-1"
                tone="signal"
              >
                {accreditedLabel}
              </Badge>
            )
          }
        </div>
        <div className="flex flex-wrap gap-4">
          <Link
            href={getServicePublicPath(service)}
            variant="cta-link"
          >
            {detailsLabel}
            <span aria-hidden="true">→</span>
          </Link>
          <Link
            href={`/wycena?t=${service.id}`}
            variant="cta-link"
          >
            {configureLabel}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </div>
  </LedgerCard>
);

const Page = (): JSX.Element => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const { cases, closing, direct, faq, guides, hero, pillars } = t(
    "home:sections",
    { returnObjects: true },
  ) as HomeContent;

  const casePaths: Record<string, string> = {
    "apetit.io": t("paths:apetitioProject"),
    "mileszko.pl": t("paths:mileszkoProject"),
    "Quick Quote": t("paths:quickQuoteProject"),
    "Retrivis": t("paths:retrivisProject"),
  };

  return (
    <Content>
      <Section density="hero">
        <div className="
          grid w-full gap-8
          lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start
        "
        >
          <div className="flex min-w-0 flex-col gap-5">
            <p className="
              w-fit rounded-sm border border-border bg-surface
              px-3 py-1.5 font-mono text-xs font-semibold
              tracking-wider text-ink-secondary uppercase
            "
            >
              [
              {" "}
              {hero.kicker}
              {" "}
              ]
            </p>
            <H1>{hero.title}</H1>
            <PrimaryParagraph className="max-w-2xl text-ink-secondary">
              {hero.lead}
            </PrimaryParagraph>
            <CtaGroup
              className="xl:flex-nowrap"
              links={
                [
                  {
                    description: hero.primaryCta.description,
                    href: "/wycena",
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
              size="md"
            />
            <dl className="
              grid grid-cols-2 gap-3 border-t border-border
              pt-5
              sm:grid-cols-4
            "
            >
              {
                hero.metrics.map(metric => (
                  <div key={metric.label}>
                    <dt className="font-mono text-h4 font-semibold text-brand">
                      {metric.value}
                    </dt>
                    <dd className="mt-1 text-xs leading-5 text-ink-muted">
                      {metric.label}
                    </dd>
                  </div>
                ))
              }
            </dl>
          </div>

          <HeroCockpitCard copy={hero.cockpit} />
        </div>
      </Section>

      <Section
        density="compact"
        id="uslugi"
        surface="alt"
      >
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            lead={pillars.lead}
            title={pillars.title}
          />
          <Tabs defaultValue="all">
            <TabsList
              aria-label={pillars.title}
              variant="pills"
            >
              {
                pillars.tabs.map(tab => (
                  <TabsTrigger
                    key={tab.id}
                    value={tab.id}
                    variant="pills"
                  >
                    {tab.label}
                  </TabsTrigger>
                ))
              }
            </TabsList>
            {
              pillars.tabs.map((tab) => {
                const filteredServices = getFilteredServices(tab.id);

                return (
                  <TabsContent
                    className="mt-6 outline-none"
                    key={tab.id}
                    value={tab.id}
                  >
                    <div className={
                      `
                        grid gap-4
                        md:grid-cols-2
                        ${filteredServices.length === 2 ? "" : "xl:grid-cols-3"}
                      `
                    }
                    >
                      {
                        filteredServices.map(service => (
                          <PillarCard
                            accreditedLabel={hero.cockpit.creditedLabel}
                            configureLabel={pillars.configureLabel}
                            detailsLabel={pillars.detailsLabel}
                            floorLabel={hero.cockpit.floorLabel}
                            key={service.id}
                            safeStartLabel={hero.cockpit.safeStartLabel}
                            service={service}
                          />
                        ))
                      }
                    </div>
                  </TabsContent>
                );
              })
            }
          </Tabs>
        </div>
      </Section>

      <Section density="compact">
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            lead={cases.lead}
            title={cases.title}
          />
          <div className="
            grid gap-4
            md:grid-cols-2
          "
          >
            {
              cases.items.map(item => (
                <LedgerCard
                  className="h-full"
                  key={item.title}
                  meta={`${item.category} // ${item.role}`}
                >
                  <div className="flex h-full flex-col gap-4">
                    <H3 className="text-h4">{item.title}</H3>
                    <div className="flex flex-col gap-3">
                      {
                        [
                          [cases.problemLabel, item.problem],
                          [cases.solutionLabel, item.solution],
                          [cases.effectLabel, item.effect],
                        ].map(([label, value]) => (
                          <div key={label}>
                            <p className="font-mono text-[10px] tracking-wider text-ink-muted uppercase">
                              {label}
                            </p>
                            <p className="mt-1 text-sm leading-6 text-ink-secondary">
                              {value}
                            </p>
                          </div>
                        ))
                      }
                    </div>
                    <Link
                      className="mt-auto w-fit"
                      href={casePaths[item.title] ?? t("paths:projects")}
                      variant="cta-link"
                    >
                      {cases.linkLabel}
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </LedgerCard>
              ))
            }
          </div>

          <div className="
            flex flex-col gap-4 border-t border-border
            pt-5
            lg:flex-row lg:items-end lg:justify-between
          "
          >
            <div className="flex flex-col gap-2">
              <p className="
                font-mono text-xs font-semibold tracking-wider text-ink
                uppercase
              "
              >
                {cases.industriesTitle}
              </p>
              <ul className="
                flex flex-wrap gap-x-4 gap-y-1 text-sm
                text-ink-secondary
              "
              >
                {
                  cases.industries.map(industry => (
                    <li key={industry}>{industry}</li>
                  ))
                }
              </ul>
            </div>
            <Link
              className="w-fit"
              href="/projekty"
              variant="cta-link"
            >
              {cases.portfolioLabel}
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </Section>

      <Section
        density="compact"
        surface="alt"
      >
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            lead={direct.lead}
            title={direct.title}
          />
          <div className="
            grid gap-4
            lg:grid-cols-2
          "
          >
            <LedgerCard>
              <div className="flex h-full flex-col gap-4">
                {
                  direct.guarantees.map((guarantee, index) => (
                    <div
                      className="
                        flex gap-3 border-b border-border pb-4
                        last:border-b-0 last:pb-0
                      "
                      key={guarantee.title}
                    >
                      <span className="font-mono text-xs text-brand">
                        {
                          String(index + 1)
                            .padStart(2, "0")
                        }
                      </span>
                      <div>
                        <H4>{guarantee.title}</H4>
                        <SecondaryParagraph className="mt-1">
                          {guarantee.description}
                        </SecondaryParagraph>
                      </div>
                    </div>
                  ))
                }
                <Link
                  className="mt-auto w-fit"
                  href="/oferta#porownanie"
                  variant="cta-link"
                >
                  {direct.comparisonLinkLabel}
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </LedgerCard>

            <LedgerCard>
              <div className="flex h-full flex-col gap-4">
                <H3 className="text-h4">{direct.videoTitle}</H3>
                <SecondaryParagraph>
                  {direct.videoDescription}
                </SecondaryParagraph>
                <div className="mt-2 overflow-hidden rounded-sm border border-border">
                  <VideoTeaser className="aspect-video" />
                </div>
                <Link
                  className="mt-auto w-fit"
                  href={t("paths:aboutMe")}
                  variant="cta-link"
                >
                  {direct.videoLinkLabel}
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </LedgerCard>
          </div>

          <VerifiedRecommendationsStrip
            badges={direct.recommendations.badges}
            heading={direct.recommendations.heading}
            items={direct.recommendations.items}
            links={
              [
                {
                  external: true,
                  href: t("paths:linkedin"),
                  label: direct.recommendations.linkedinLabel,
                },
              ]
            }
            verifiedLabel={direct.recommendations.verifiedLabel}
          />
        </div>
      </Section>

      <Section density="compact">
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            lead={guides.lead}
            title={guides.title}
          />
          <div className="
            grid gap-4
            md:grid-cols-3
          "
          >
            {
              guides.items.map((guide, index) => (
                <LedgerCard
                  className="h-full"
                  key={guide.title}
                >
                  <div className="flex h-full flex-col gap-2">
                    <H4>{guide.title}</H4>
                    <SecondaryParagraph>
                      {guide.description}
                    </SecondaryParagraph>
                    <Link
                      className="mt-auto w-fit"
                      href={t(`paths:guideArticles.${GUIDE_ARTICLE_IDS[index]}`)}
                      variant="cta-link"
                    >
                      {guides.linkLabel}
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </LedgerCard>
              ))
            }
          </div>
          <Link
            className="w-fit"
            href={t("paths:guides")}
            variant="cta-link"
          >
            {guides.allLabel}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </Section>

      <Section
        density="compact"
        id="faq"
        surface="alt"
      >
        <div className="flex w-full flex-col gap-6">
          <H2>{faq.title}</H2>
          <Accordion>
            {
              faq.items.map((item, index) => (
                <AccordionItem
                  className="border-b border-border"
                  key={item.question}
                  value={`home-faq-${index}`}
                >
                  <AccordionTrigger className="
                    group flex w-full items-center justify-between
                    gap-4 py-4 text-left font-heading text-h4
                    font-semibold text-ink transition-colors
                    hover:text-brand
                    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
                  "
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className="
                        size-4 shrink-0 text-ink-muted transition-transform
                        group-data-[state=open]:rotate-180
                      "
                      strokeWidth={2}
                    />
                  </AccordionTrigger>
                  <AccordionContent className="pb-4 text-sm leading-6 text-ink-secondary">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))
            }
          </Accordion>
        </div>
      </Section>

      <Section density="compact">
        <CockpitPanel tab={closing.eyebrow}>
          <H2 className="max-w-3xl text-cockpit-ink">{closing.title}</H2>
          <div className="
            mt-6 grid gap-4
            lg:grid-cols-3
          "
          >
            {
              closing.actions.map((action) => {
                const href = getClosingHref(
                  action.target,
                  t("paths:calendar"),
                );
                const isExternal = action.target === "calendar";

                return (
                  <div
                    className="
                      flex h-full flex-col gap-3 rounded-sm
                      border border-cockpit-border bg-cockpit-card p-5
                    "
                    key={action.eyebrow}
                  >
                    <MonoLabel className="text-brand-bright">
                      {action.eyebrow}
                    </MonoLabel>
                    <H3 className="text-cockpit-ink">{action.title}</H3>
                    <p className="text-sm leading-6 text-cockpit-muted">
                      {action.description}
                    </p>
                    <Link
                      className="mt-auto w-full"
                      href={href}
                      onClick={
                        isExternal ?
                          () => {
                            trackBookCallClick("home-closing");
                          } :
                          undefined
                      }
                      rel={isExternal ? "noopener noreferrer" : undefined}
                      size="sm"
                      target={isExternal ? "_blank" : undefined}
                      variant={
                        action.target === "configurator" ?
                          "cta-primary" :
                          "cta-cockpit-secondary"
                      }
                    >
                      {action.ctaLabel}
                    </Link>
                  </div>
                );
              })
            }
          </div>
        </CockpitPanel>
      </Section>
    </Content>
  );
};

export { Page };
