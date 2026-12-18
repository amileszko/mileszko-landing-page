import {
  ActionLabel,
  Badge,
  CaseSummaryCard,
  CockpitPanel,
  Content,
  CtaGroup,
  FaqAccordion,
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
  SectionIntro,
  VerifiedRecommendationsStrip,
  VideoTeaser,
} from "@components";
import { Tabs } from "@components/Tabs/Tabs";
import { TabsContent } from "@components/Tabs/TabsContent";
import { TabsList } from "@components/Tabs/TabsList";
import { TabsTrigger } from "@components/Tabs/TabsTrigger";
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
  eyebrow: string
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
  eyebrow: string
  guarantees: { description: string, title: string }[]
  lead: string
  recommendations: React.ComponentProps<typeof VerifiedRecommendationsStrip> & {
    githubLabel: string
    linkedinLabel: string
  }
  title: string
  videoDescription: string
  videoLinkLabel: string
  videoTitle: string
}

interface FaqContent {
  eyebrow: string
  items: { answer: string, question: string }[]
  title: string
}

interface GuidesContent {
  allLabel: string
  eyebrow: string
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
  eyebrow: string
  lead: string
  tabs: { id: string, label: string }[]
  title: string
}

const PILLAR_FILTERS: Record<string, ServiceId[]> = {
  ai: ["ai", "mvp"],
  all: servicesCatalog.map(service => service.id),
  build: ["mvp", "rescue"],
  cost: ["audit", "advisory"],
  rescue: ["rescue", "advisory"],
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
            {" – "}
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
            <ActionLabel>{detailsLabel}</ActionLabel>
          </Link>
          <Link
            href={`/wycena?t=${service.id}`}
            variant="cta-link"
          >
            <ActionLabel>{configureLabel}</ActionLabel>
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
  const guideMetadata = t(
    "guideArticles:guideArticles",
    { returnObjects: true },
  ) as Record<string, {
    article: {
      category: string
      description: string
      readingTime: string
      title: string
    }
  }>;
  const formatGuideMeta = (guideId: string) => {
    const meta = guideMetadata[guideId].article;

    return `${meta.category} // ${meta.readingTime}`;
  };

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
              flex w-fit items-center gap-2 rounded-sm
              border border-border bg-surface px-3 py-1.5
              font-mono text-xs font-semibold tracking-wider text-ink-secondary
              uppercase
            "
            >
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full bg-success-500"
              />
              {hero.kicker}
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
            eyebrow={pillars.eyebrow}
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
            eyebrow={cases.eyebrow}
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
                <CaseSummaryCard
                  category={item.category}
                  effect={item.effect}
                  effectLabel={cases.effectLabel}
                  href={casePaths[item.title] ?? t("paths:projects")}
                  key={item.title}
                  linkLabel={cases.linkLabel}
                  problem={item.problem}
                  problemLabel={cases.problemLabel}
                  role={item.role}
                  solution={item.solution}
                  solutionLabel={cases.solutionLabel}
                  title={item.title}
                />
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
              <ActionLabel>{cases.portfolioLabel}</ActionLabel>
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
            eyebrow={direct.eyebrow}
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
                      className={
                        `
                          flex gap-3 pb-4
                          ${index === direct.guarantees.length - 1 ?
                      "" :
                      "border-b border-border"}
                        `
                      }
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
                  <ActionLabel>{direct.comparisonLinkLabel}</ActionLabel>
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
                  <ActionLabel>{direct.videoLinkLabel}</ActionLabel>
                </Link>
              </div>
            </LedgerCard>
          </div>

          <VerifiedRecommendationsStrip
            badges={direct.recommendations.badges}
            emptyLabel={direct.recommendations.emptyLabel}
            heading={direct.recommendations.heading}
            items={direct.recommendations.items}
            links={
              [
                {
                  external: true,
                  href: t("paths:linkedin"),
                  label: direct.recommendations.linkedinLabel,
                },
                {
                  external: true,
                  href: t("paths:github"),
                  label: direct.recommendations.githubLabel,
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
            eyebrow={guides.eyebrow}
            lead={guides.lead}
            title={guides.title}
          />
          <div className="
            grid gap-4
            md:grid-cols-3
          "
          >
            {
              GUIDE_ARTICLE_IDS.map((guideId) => {
                const article = guideMetadata[guideId].article;

                return (
                  <LedgerCard
                    className="h-full"
                    key={guideId}
                  >
                    <div className="flex h-full flex-col gap-2">
                      <MonoLabel>
                        {formatGuideMeta(guideId)}
                      </MonoLabel>
                      <H4>{article.title}</H4>
                      <SecondaryParagraph>
                        {article.description}
                      </SecondaryParagraph>
                      <Link
                        className="mt-auto w-fit"
                        href={t(`paths:guideArticles.${guideId}`)}
                        variant="cta-link"
                      >
                        <ActionLabel>{guides.linkLabel}</ActionLabel>
                      </Link>
                    </div>
                  </LedgerCard>
                );
              })
            }
          </div>
          <Link
            className="w-fit"
            href={t("paths:guides")}
            variant="cta-link"
          >
            <ActionLabel>{guides.allLabel}</ActionLabel>
          </Link>
        </div>
      </Section>

      <Section
        density="compact"
        id="faq"
        surface="alt"
      >
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            eyebrow={faq.eyebrow}
            title={faq.title}
          />
          <FaqAccordion
            idPrefix="home-faq"
            items={faq.items}
          />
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
                      <ActionLabel
                        addArrow
                        direction={isExternal ? "external" : "forward"}
                      >
                        {action.ctaLabel}
                      </ActionLabel>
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
