import {
  Content,
  H2,
  H3,
  LedgerCard,
  Link,
  PrimaryParagraph,
  SecondaryParagraph,
  Section,
  ServiceClosingCockpit,
  ServiceFaqSection,
  ServiceHeroCockpit,
  type ServiceHeroCockpitCopy,
  ServiceRelatedGuides,
  type ServiceRelatedGuidesContent,
} from "@components";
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
  items: CaseItem[]
  lead: string
  linkLabel: string
  problemLabel: string
  solutionLabel: string
  title: string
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
  guardrails: string[]
  guardrailsTitle: string
  lead: string
  note: string
  title: string
}

interface FaqContent {
  items: { answer: string, question: string }[]
  title: string
}

interface MatrixContent {
  bestForLabel: string
  diagramDescription: string
  diagramTitle: string
  footnote: string
  lead: string
  nodes: MatrixNode[]
  tiers: MatrixTier[]
  title: string
}

interface UseCasesContent {
  items: ArchetypeItem[]
  lead: string
  title: string
}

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

const Page = (): JSX.Element => {
  const { t } = useTranslation("serviceAi");
  const hero = t("hero", { returnObjects: true }) as ServiceHeroCockpitCopy;
  const useCases = t("useCases", { returnObjects: true }) as UseCasesContent;
  const matrix = t("matrix", { returnObjects: true }) as MatrixContent;
  const economics = t("economics", { returnObjects: true }) as EconomicsContent;
  const cases = t("cases", { returnObjects: true }) as CasesContent;
  const faq = t("faq", { returnObjects: true }) as FaqContent;
  const relatedGuides = t("relatedGuides", { returnObjects: true }) as ServiceRelatedGuidesContent;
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
                  meta={
                    String(index + 1)
                      .padStart(2, "0")
                  }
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
        divider
      >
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
                  meta={item.category}
                >
                  <div className="flex h-full flex-col gap-4">
                    <H3 className="text-h4">{item.title}</H3>
                    <div className="flex flex-col gap-3">
                      <div>
                        <p className="font-mono text-[10px] tracking-wider text-ink-muted uppercase">
                          {cases.problemLabel}
                        </p>
                        <p className="mt-1 text-sm leading-6 text-ink-secondary">
                          {item.problem}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-[10px] tracking-wider text-ink-muted uppercase">
                          {cases.solutionLabel}
                        </p>
                        <p className="mt-1 text-sm leading-6 text-ink-secondary">
                          {item.solution}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-[10px] tracking-wider text-ink-muted uppercase">
                          {cases.effectLabel}
                        </p>
                        <p className="mt-1 text-sm leading-6 text-ink-secondary">
                          {item.effect}
                        </p>
                      </div>
                    </div>
                    <Link
                      className="mt-auto w-fit"
                      href={caseLinks[item.title] ?? t("paths:projects")}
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
        </div>
      </Section>

      <ServiceRelatedGuides content={relatedGuides} />

      <ServiceFaqSection
        items={faq.items}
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
        title={closing.title}
      />
    </Content>
  );
};

export { Page };
