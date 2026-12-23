import {
  ActionLabel,
  CaseSummaryCard,
  Content,
  H3,
  IndexedCardHeader,
  LedgerCard,
  Link,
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
} from "@components";
import { BookOpenCheck, FileSpreadsheet, MessageSquare } from "lucide-react";
import { type JSX } from "react";
import { useTranslation } from "react-i18next";

import {
  AiPrivacyAndRagMatrix,
  type MatrixNode,
  type MatrixTier,
} from "./AiPrivacyAndRagMatrix";

interface ArchetypeItem {
  description: string
  title: string
}

interface CaseItem {
  category: string
  effect: string
  problem: string
  solution: string
  title: string
}

interface CasesContent {
  effectLabel: string
  eyebrow: string
  items: CaseItem[]
  lead: string
  linkLabel: string
  problemLabel: string
  solutionLabel: string
  title: string
  trackRecord: {
    description: string
    linkLabel: string
    title: string
  }
}

interface ClosingContent {
  actions: {
    ctaLabel: string
    description: string
    eyebrow: string
    target: "contact" | "pilot" | "rag"
    title: string
  }[]
  eyebrow: string
  title: string
}

interface EconomicsContent {
  comparisonRows: {
    label: string
    value: string
  }[]
  comparisonTitle: string
  eyebrow: string
  guardrails: string[]
  guardrailsTitle: string
  lead: string
  note: string
  title: string
}

interface FaqContent {
  eyebrow: string
  items: { answer: string, question: string }[]
  title: string
}

interface MatrixContent {
  bestForLabel: string
  diagramDescription: string
  diagramTitle: string
  eyebrow: string
  footnote: string
  lead: string
  nodes: MatrixNode[]
  tiers: MatrixTier[]
  title: string
}

interface UseCasesContent {
  eyebrow: string
  items: ArchetypeItem[]
  lead: string
  title: string
}

const USE_CASE_ICONS = [
  FileSpreadsheet,
  MessageSquare,
  BookOpenCheck,
] as const;

const Page = (): JSX.Element => {
  const { t } = useTranslation("serviceAi");
  const hero = t("hero", { returnObjects: true }) as ServiceHeroCockpitCopy;
  const useCases = t("useCases", { returnObjects: true }) as UseCasesContent;
  const matrix = t("matrix", { returnObjects: true }) as MatrixContent;
  const economics = t("economics", { returnObjects: true }) as EconomicsContent;
  const cases = t("cases", { returnObjects: true }) as CasesContent;
  const faq = t("faq", { returnObjects: true }) as FaqContent;
  const relatedGuides = t("relatedGuides", { returnObjects: true }) as ServiceRelatedGuidesContent;
  const relatedServices = t("relatedServices", { returnObjects: true }) as ServiceRelatedServicesContent;
  const closing = t("closing", { returnObjects: true }) as ClosingContent;

  const caseLinks: Record<string, string> = {
    "Quick Quote": t("paths:quickQuoteProject"),
    "Retrivis": t("paths:retrivisProject"),
  };

  const closingHrefs: Record<ClosingContent["actions"][number]["target"], string> = {
    contact: t("paths:contact"),
    pilot: "/wycena?t=ai&p=voice_doc",
    rag: "/wycena?t=ai&p=rag_kb",
  };

  return (
    <Content>
      <Section density="hero">
        <ServiceHeroCockpit
          copy={hero}
          serviceId="ai"
        />
      </Section>

      <Section
        density="compact"
        surface="alt"
      >
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            eyebrow={useCases.eyebrow}
            lead={useCases.lead}
            title={useCases.title}
          />
          <div className="
            grid gap-4
            lg:grid-cols-3
          "
          >
            {
              useCases.items.map((item, index) => (
                <LedgerCard
                  className="h-full"
                  key={item.title}
                >
                  <div className="flex h-full flex-col gap-3">
                    <IndexedCardHeader
                      icon={USE_CASE_ICONS[index] ?? FileSpreadsheet}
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
        </div>
      </Section>

      <Section density="compact">
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            eyebrow={matrix.eyebrow}
            lead={matrix.lead}
            title={matrix.title}
          />
          <AiPrivacyAndRagMatrix
            bestForLabel={matrix.bestForLabel}
            diagramDescription={matrix.diagramDescription}
            diagramTitle={matrix.diagramTitle}
            footnote={matrix.footnote}
            nodes={matrix.nodes}
            tiers={matrix.tiers}
          />
        </div>
      </Section>

      <Section
        density="compact"
        surface="alt"
      >
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            eyebrow={economics.eyebrow}
            lead={economics.lead}
            title={economics.title}
          />
          <div className="
            grid gap-4
            lg:grid-cols-2
          "
          >
            <LedgerCard className="h-full">
              <div className="flex h-full flex-col gap-4">
                <H3 className="text-h4">{economics.comparisonTitle}</H3>
                <dl className="flex flex-col divide-y divide-border">
                  {
                    economics.comparisonRows.map(row => (
                      <div
                        className="
                          flex flex-col gap-1 py-3
                          first:pt-0
                          last:pb-0
                        "
                        key={row.label}
                      >
                        <dt className="text-sm font-medium text-ink">
                          {row.label}
                        </dt>
                        <dd className="text-sm leading-6 text-ink-secondary">
                          {row.value}
                        </dd>
                      </div>
                    ))
                  }
                </dl>
                <p className="mt-auto text-xs leading-5 text-ink-muted">
                  {economics.note}
                </p>
              </div>
            </LedgerCard>
            <LedgerCard className="h-full">
              <div className="flex h-full flex-col gap-4">
                <H3 className="text-h4">{economics.guardrailsTitle}</H3>
                <ul className="flex flex-col gap-3">
                  {
                    economics.guardrails.map(item => (
                      <li
                        className="flex gap-3 text-sm leading-6 text-ink-secondary"
                        key={item}
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-brand"
                        />
                        {item}
                      </li>
                    ))
                  }
                </ul>
              </div>
            </LedgerCard>
          </div>
        </div>
      </Section>

      <Section
        density="compact"
      >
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
                  href={caseLinks[item.title] ?? t("paths:projects")}
                  key={item.title}
                  linkLabel={cases.linkLabel}
                  problem={item.problem}
                  problemLabel={cases.problemLabel}
                  solution={item.solution}
                  solutionLabel={cases.solutionLabel}
                  title={item.title}
                />
              ))
            }
          </div>

          <LedgerCard className="border-t-2 border-t-brand">
            <div className="flex flex-col gap-3">
              <H3 className="text-h4">{cases.trackRecord.title}</H3>
              <SecondaryParagraph>
                {cases.trackRecord.description}
              </SecondaryParagraph>
              <Link
                className="w-fit"
                href={t("paths:projectsExperience")}
                variant="cta-link"
              >
                <ActionLabel>{cases.trackRecord.linkLabel}</ActionLabel>
              </Link>
            </div>
          </LedgerCard>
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
            variant: action.target === "pilot" ?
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
