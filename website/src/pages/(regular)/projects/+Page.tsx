import {
  ActionLabel,
  ApetitSchematic,
  Badge,
  Content,
  H1,
  H3,
  Kicker,
  Link,
  MileszkoSchematic,
  MonoLabel,
  PrimaryParagraph,
  QuickQuoteSchematic,
  RetrivisSchematic,
  SecondaryParagraph,
  Section,
  SectionIntro,
  ServiceClosingCockpit,
  ServiceFaqSection,
  Table,
  VerifiedRecommendationsStrip,
} from "@components";
import { Tabs } from "@components/Tabs/Tabs";
import { TabsContent } from "@components/Tabs/TabsContent";
import { TabsList } from "@components/Tabs/TabsList";
import { TabsTrigger } from "@components/Tabs/TabsTrigger";
import { cn } from "@mileszko-landing-page/ui/classNames";
import { type ComponentType, type JSX } from "react";
import { useTranslation } from "react-i18next";

interface CaseStudy {
  architecture: string
  caseNumber: string
  categories: string[]
  ctaHref: string
  ctaLabel?: string
  id: string
  imageAlt: string
  industry: string
  liveUrl: string
  name: string
  problem: string
  result: string
  role: string
  screenshot: string
  tagline: string
  tech: string[]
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

interface ExperienceContent {
  eyebrow: string
  headers: string[]
  lead: string
  note: string
  rows: string[][]
  scrollHint: string
  title: string
}

interface FaqContent {
  eyebrow: string
  items: { answer: string, question: string }[]
  title: string
}

interface HeroContent {
  eyebrow: string
  filters: { id: string, label: string }[]
  filtersLabel: string
  lead: string
  metrics: { label: string, value: string }[]
  primaryCta: {
    description: string
    label: string
  }
  secondaryCta: {
    description: string
    label: string
  }
  title: string
}

interface ProjectsContent {
  caseLabel: string
  ctaLabel: string
  eyebrow: string
  items: CaseStudy[]
  lead: string
  liveLabel: string
  outcomeLabels: {
    architecture: string
    problem: string
    result: string
  }
  title: string
  viewLabels: {
    architecture: string
    ui: string
  }
}

interface RecommendationsContent {
  badges: string[]
  heading: string
  items: { name: string, quote: string, role: string }[]
  linkedinLabel: string
  verifiedLabel: string
}

const SCHEMATICS: Record<string, ComponentType> = {
  "apetit-io": ApetitSchematic,
  "mileszko-pl": MileszkoSchematic,
  "quick-quote": QuickQuoteSchematic,
  "retrivis": RetrivisSchematic,
};

const CaseDossier = ({
  content,
  isFirst,
  project,
}: {
  content: ProjectsContent
  isFirst: boolean
  project: CaseStudy
}) => {
  const Schematic = SCHEMATICS[project.id];

  return (
    <article
      className="
        scroll-mt-24 overflow-hidden rounded-sm border border-border
        bg-surface
      "
      id={project.id}
    >
      <div className="
        flex flex-wrap items-center justify-between gap-3
        bg-cockpit px-5 py-3 text-cockpit-ink
      "
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="
            rounded-xs bg-brand px-2 py-0.5 font-mono
            text-xs font-semibold text-surface
          "
          >
            {content.caseLabel}
            {" "}
            {project.caseNumber}
          </span>
          <span className="font-mono text-[11px] text-cockpit-muted">
            {project.role}
            {" // "}
            {project.industry}
          </span>
        </div>
        {
          project.liveUrl && (
            <Link
              className="shrink-0"
              href={project.liveUrl}
              rel="noopener noreferrer"
              target="_blank"
              variant="cta-cockpit-link"
            >
              <ActionLabel direction="external">{content.liveLabel}</ActionLabel>
            </Link>
          )
        }
      </div>

      <div className="
        flex flex-col gap-6 p-4
        md:p-6
      "
      >
        <div className="flex max-w-3xl flex-col gap-2">
          <H3 className="text-h3">{project.name}</H3>
          <PrimaryParagraph className="text-ink-secondary">
            {project.tagline}
          </PrimaryParagraph>
        </div>

        <Tabs defaultValue="ui">
          <TabsList
            aria-label={`${content.viewLabels.ui} / ${content.viewLabels.architecture}`}
            variant="pills"
          >
            <TabsTrigger
              value="ui"
              variant="pills"
            >
              {content.viewLabels.ui}
            </TabsTrigger>
            <TabsTrigger
              value="architecture"
              variant="pills"
            >
              {content.viewLabels.architecture}
            </TabsTrigger>
          </TabsList>
          <TabsContent
            className="mt-4 outline-none"
            value="ui"
          >
            <div className="overflow-hidden rounded-sm border border-border bg-surface-muted">
              <div className="
                flex items-center gap-1.5 border-b border-border
                bg-cockpit px-3 py-2
              "
              >
                <span className="size-2 rounded-full bg-cockpit-muted/60" />
                <span className="size-2 rounded-full bg-cockpit-muted/40" />
                <span className="size-2 rounded-full bg-brand/70" />
              </div>
              <img
                alt={project.imageAlt}
                className="block w-full"
                decoding="async"
                height={800}
                loading={isFirst ? undefined : "lazy"}
                src={project.screenshot}
                width={1280}
              />
            </div>
          </TabsContent>
          <TabsContent
            className="mt-4 outline-none"
            value="architecture"
          >
            <Schematic />
          </TabsContent>
        </Tabs>

        <div className="
          grid gap-4
          md:grid-cols-3
        "
        >
          {
            (["problem", "architecture", "result"] as const).map(key => (
              <div
                className={
                  cn(
                    `
                      flex h-full flex-col gap-2 rounded-sm
                      border p-4
                    `,
                    key === "result" ?
                      "border-brand-border bg-brand-soft/65" :
                      "border-border bg-surface-muted",
                  )
                }
                key={key}
              >
                <MonoLabel
                  className={key === "result" ? "font-semibold text-brand" : undefined}
                >
                  {content.outcomeLabels[key]}
                </MonoLabel>
                {
                  key === "result" ?
                    (
                      <p className="text-sm leading-6 font-medium text-ink">
                        {project[key]}
                      </p>
                    ) :
                    (
                      <SecondaryParagraph>
                        {project[key]}
                      </SecondaryParagraph>
                    )
                }
              </div>
            ))
          }
        </div>

        <ul className="flex flex-wrap gap-2">
          {
            project.tech.map(item => (
              <li key={item}>
                <Badge tone="muted">{item}</Badge>
              </li>
            ))
          }
        </ul>

        <Link
          className="w-fit"
          href={project.ctaHref}
          variant="cta-primary"
        >
          <ActionLabel>{project.ctaLabel ?? content.ctaLabel}</ActionLabel>
        </Link>
      </div>
    </article>
  );
};

const Page = (): JSX.Element => {
  const { t } = useTranslation("projects");
  const hero = t("sections.hero", { returnObjects: true }) as HeroContent;
  const projects = t("sections.projects", { returnObjects: true }) as ProjectsContent;
  const experience = t("sections.experience", { returnObjects: true }) as ExperienceContent;
  const faq = t("sections.faq", { returnObjects: true }) as FaqContent;
  const recommendations = t("sections.recommendations", { returnObjects: true }) as RecommendationsContent;
  const closing = t("sections.closing", { returnObjects: true }) as ClosingContent;

  const getFilteredProjects = (filterId: string): CaseStudy[] =>
    filterId === "all" ?
      projects.items :
      projects.items.filter(project => project.categories.includes(filterId));

  const getClosingHref = (
    target: ClosingContent["actions"][number]["target"],
  ): string => {
    if (target === "configurator") {
      return "/wycena";
    }

    if (target === "contact") {
      return t("paths:contact");
    }

    return t("paths:calendar");
  };

  return (
    <Content>
      <Tabs defaultValue="all">
        <Section density="hero">
          <div className="flex w-full flex-col gap-6">
            <Kicker>{hero.eyebrow}</Kicker>
            <H1>{hero.title}</H1>
            <PrimaryParagraph className="max-w-3xl text-ink-secondary">
              {hero.lead}
            </PrimaryParagraph>
            <div className="
              flex flex-col gap-3
              sm:flex-row sm:items-start
            "
            >
              <div className="flex flex-col gap-1">
                <Link
                  className="w-fit"
                  href="/wycena"
                  variant="cta-primary"
                >
                  <ActionLabel>{hero.primaryCta.label}</ActionLabel>
                </Link>
                <p className="max-w-xs text-xs text-ink-muted">
                  {hero.primaryCta.description}
                </p>
              </div>
              <div className="flex flex-col gap-1">
                <Link
                  className="w-fit"
                  href="#projekty"
                  variant="cta-secondary"
                >
                  <ActionLabel>{hero.secondaryCta.label}</ActionLabel>
                </Link>
                <p className="max-w-xs text-xs text-ink-muted">
                  {hero.secondaryCta.description}
                </p>
              </div>
            </div>
            <dl className="
              grid grid-cols-2 gap-3 border-t border-border
              pt-5
              md:grid-cols-4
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
        </Section>

        <Section
          density="compact"
          id="projekty"
          surface="alt"
        >
          <div className="flex w-full flex-col gap-6">
            <SectionIntro
              eyebrow={projects.eyebrow}
              lead={projects.lead}
              title={projects.title}
            />
            <TabsList
              aria-label={hero.filtersLabel}
              variant="pills"
            >
              {
                hero.filters.map(filter => (
                  <TabsTrigger
                    key={filter.id}
                    value={filter.id}
                    variant="pills"
                  >
                    {filter.label}
                  </TabsTrigger>
                ))
              }
            </TabsList>
            {
              hero.filters.map(filter => (
                <TabsContent
                  className="flex flex-col gap-6 outline-none"
                  key={filter.id}
                  value={filter.id}
                >
                  {
                    getFilteredProjects(filter.id)
                      .map((project, index) => (
                        <CaseDossier
                          content={projects}
                          isFirst={index === 0}
                          key={project.id}
                          project={project}
                        />
                      ))
                  }
                </TabsContent>
              ))
            }
          </div>
        </Section>

        <Section
          className="scroll-mt-24"
          density="compact"
          id="doswiadczenie-branzowe"
        >
          <div className="flex w-full flex-col gap-6">
            <SectionIntro
              eyebrow={experience.eyebrow}
              lead={experience.lead}
              title={experience.title}
            />
            <Table
              caption={experience.title}
              headers={experience.headers}
              highlightLastColumn
              rows={experience.rows}
              scrollHint={experience.scrollHint}
            />
            <p className="max-w-4xl text-xs leading-5 text-ink-muted">
              {experience.note}
            </p>
            <VerifiedRecommendationsStrip
              badges={recommendations.badges}
              heading={recommendations.heading}
              items={recommendations.items}
              links={
                [
                  {
                    external: true,
                    href: t("paths:linkedin"),
                    label: recommendations.linkedinLabel,
                  },
                ]
              }
              verifiedLabel={recommendations.verifiedLabel}
            />
          </div>
        </Section>

        <ServiceFaqSection
          eyebrow={faq.eyebrow}
          items={faq.items}
          surface="alt"
          title={faq.title}
        />

        <ServiceClosingCockpit
          actions={
            closing.actions.map(action => ({
              ctaLabel: action.ctaLabel,
              description: action.description,
              external: action.target === "calendar",
              eyebrow: action.eyebrow,
              href: getClosingHref(action.target),
              title: action.title,
              trackingPlacement: action.target === "calendar" ?
                "projects-closing" :
                undefined,
              variant: action.target === "configurator" ?
                "cta-primary" :
                "cta-cockpit-secondary",
            }))
          }
          eyebrow={closing.eyebrow}
          title={closing.title}
        />
      </Tabs>
    </Content>
  );
};

export { Page };
