import {
  ActionLabel,
  Badge,
  Content,
  H3,
  IndexedCardHeader,
  LedgerCard,
  Link,
  type SampleReportExcerptContent,
  SecondaryParagraph,
  Section,
  SectionIntro,
  ServiceClosingCockpit,
  ServiceFaqSection,
  ServiceHeroCockpit,
  type ServiceHeroCockpitCopy,
  ServiceRelatedGuides,
  type ServiceRelatedGuidesContent,
  ServiceRelatedServices,
  type ServiceRelatedServicesContent,
  ServiceSampleReportExcerpt,
} from "@components";
import { Database, GitBranch, Globe, KeyRound } from "lucide-react";
import { type JSX } from "react";
import { useTranslation } from "react-i18next";

import {
  ProductionWallChecklist,
  type ProductionWallItem,
} from "./ProductionWallChecklist";

interface ChecklistContent {
  eyebrow: string
  headers: string[]
  items: ProductionWallItem[]
  lead: string
  note: string
  scrollHint: string
  tableCaption: string
  title: string
}

interface ClosingContent {
  actions: {
    ctaLabel: string
    description: string
    eyebrow: string
    target: "contact" | "diag" | "single"
    title: string
  }[]
  eyebrow: string
  title: string
}

interface DiagnosisContent {
  ctaLabel: string
  ctaNote: string
  eyebrow: string
  lead: string
  price: string
  priceBadge: string
  sample: SampleReportExcerptContent
  steps: {
    description: string
    title: string
  }[]
  title: string
}

interface FaqContent {
  eyebrow: string
  items: { answer: string, question: string }[]
  title: string
}

interface ReadinessContent {
  eyebrow: string
  items: {
    description: string
    title: string
  }[]
  lead: string
  note: string
  proof: {
    description: string
    linkLabel: string
    metrics: string[]
    title: string
  }
  title: string
}

interface ScenariosContent {
  eyebrow: string
  items: {
    description: string
    label: string
    title: string
  }[]
  lead: string
  title: string
}

const READINESS_ICONS = [
  GitBranch,
  Database,
  Globe,
  KeyRound,
] as const;

const Page = (): JSX.Element => {
  const { t } = useTranslation("serviceRescue");
  const hero = t("hero", { returnObjects: true }) as ServiceHeroCockpitCopy;
  const scenarios = t("scenarios", { returnObjects: true }) as ScenariosContent;
  const checklist = t("checklist", { returnObjects: true }) as ChecklistContent;
  const diagnosis = t("diagnosis", { returnObjects: true }) as DiagnosisContent;
  const readiness = t("readiness", { returnObjects: true }) as ReadinessContent;
  const faq = t("faq", { returnObjects: true }) as FaqContent;
  const relatedGuides = t("relatedGuides", { returnObjects: true }) as ServiceRelatedGuidesContent;
  const relatedServices = t("relatedServices", { returnObjects: true }) as ServiceRelatedServicesContent;
  const closing = t("closing", { returnObjects: true }) as ClosingContent;

  const closingHrefs: Record<
    ClosingContent["actions"][number]["target"],
    string
  > = {
    contact: t("paths:contact"),
    diag: "/wycena?t=rescue&o=diag_only",
    single: "/wycena?t=rescue&o=single_blocker",
  };

  return (
    <Content>
      <Section density="hero">
        <ServiceHeroCockpit
          copy={hero}
          serviceId="rescue"
        />
      </Section>

      <Section
        density="compact"
        surface="alt"
      >
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            eyebrow={scenarios.eyebrow}
            lead={scenarios.lead}
            title={scenarios.title}
          />
          <div className="
            grid gap-4
            lg:grid-cols-3
          "
          >
            {
              scenarios.items.map(item => (
                <LedgerCard
                  className="h-full"
                  key={item.title}
                  meta={item.label}
                >
                  <div className="flex h-full flex-col gap-2">
                    <H3 className="text-h4">{item.title}</H3>
                    <SecondaryParagraph>
                      {item.description}
                    </SecondaryParagraph>
                  </div>
                </LedgerCard>
              ))
            }
          </div>
        </div>
      </Section>

      <Section density="compact">
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            eyebrow={checklist.eyebrow}
            lead={checklist.lead}
            title={checklist.title}
          />
          <ProductionWallChecklist
            caption={checklist.tableCaption}
            headers={checklist.headers}
            items={checklist.items}
            note={checklist.note}
            scrollHint={checklist.scrollHint}
          />
        </div>
      </Section>

      <Section
        density="compact"
        surface="alt"
      >
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            eyebrow={diagnosis.eyebrow}
            lead={diagnosis.lead}
            title={diagnosis.title}
          />
          <div className="
            grid gap-4
            lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start
          "
          >
            <ol className="flex flex-col divide-y divide-border">
              {
                diagnosis.steps.map((step, index) => (
                  <li
                    className="
                      flex gap-4 py-4
                      first:pt-0
                      last:pb-0
                    "
                    key={step.title}
                  >
                    <span className="
                      mt-0.5 font-mono text-xs font-semibold tracking-wider
                      text-brand
                    "
                    >
                      {
                        String(index + 1)
                          .padStart(2, "0")
                      }
                    </span>
                    <div className="flex flex-col gap-1">
                      <H3 className="text-base">{step.title}</H3>
                      <SecondaryParagraph>
                        {step.description}
                      </SecondaryParagraph>
                    </div>
                  </li>
                ))
              }
            </ol>
            <LedgerCard
              className="self-start"
              highlight
            >
              <div className="flex flex-col gap-4">
                <p className="font-mono text-h3 font-semibold tracking-tight text-brand">
                  {diagnosis.price}
                </p>
                <Badge tone="signal">{diagnosis.priceBadge}</Badge>
                <Link
                  className="w-full"
                  href={closingHrefs.diag}
                  variant="cta-primary"
                >
                  <ActionLabel>{diagnosis.ctaLabel}</ActionLabel>
                </Link>
                <p className="
                  border-t border-border pt-3 text-xs leading-5
                  text-ink-muted
                "
                >
                  {diagnosis.ctaNote}
                </p>
              </div>
            </LedgerCard>
          </div>

          <ServiceSampleReportExcerpt content={diagnosis.sample} />
        </div>
      </Section>

      <Section
        density="compact"
      >
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            eyebrow={readiness.eyebrow}
            lead={readiness.lead}
            title={readiness.title}
          />
          <div className="
            grid gap-4
            md:grid-cols-2
          "
          >
            {
              readiness.items.map((item, index) => (
                <LedgerCard
                  className="h-full"
                  key={item.title}
                >
                  <div className="flex h-full flex-col gap-3">
                    <IndexedCardHeader
                      icon={READINESS_ICONS[index] ?? KeyRound}
                      index={index}
                      title={item.title}
                    />
                    <SecondaryParagraph>
                      {item.description}
                    </SecondaryParagraph>
                  </div>
                </LedgerCard>
              ))
            }
          </div>

          <LedgerCard className="border-t-2 border-t-brand">
            <div className="flex flex-col gap-3">
              <H3 className="text-h4">{readiness.proof.title}</H3>
              <SecondaryParagraph>
                {readiness.proof.description}
              </SecondaryParagraph>
              <ul className="flex flex-wrap gap-2">
                {
                  readiness.proof.metrics.map(metric => (
                    <li key={metric}>
                      <Badge tone="signal">{metric}</Badge>
                    </li>
                  ))
                }
              </ul>
              <Link
                className="w-fit"
                href={t("paths:projectsExperience")}
                variant="cta-link"
              >
                <ActionLabel>{readiness.proof.linkLabel}</ActionLabel>
              </Link>
            </div>
          </LedgerCard>

          <p className="max-w-3xl text-xs leading-5 text-ink-muted">
            {readiness.note}
          </p>
          <ServiceRelatedServices content={relatedServices} />
        </div>
      </Section>

      <ServiceRelatedGuides content={relatedGuides} surface="alt" />

      <ServiceFaqSection
        eyebrow={faq.eyebrow}
        items={faq.items}
        surface="default"
        title={faq.title}
      />

      <ServiceClosingCockpit
        actions={
          closing.actions.map(action => ({
            ctaLabel: action.ctaLabel,
            description: action.description,
            eyebrow: action.eyebrow,
            href: closingHrefs[action.target],
            title: action.title,
            variant: action.target === "diag" ?
              "cta-primary" :
              "cta-cockpit-secondary",
          }))
        }
        eyebrow={closing.eyebrow}
        surface="alt"
        title={closing.title}
      />
    </Content>
  );
};

export { Page };
