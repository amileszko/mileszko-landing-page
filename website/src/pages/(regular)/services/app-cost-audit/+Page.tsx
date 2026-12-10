import {
  ActionLabel,
  Badge,
  Content,
  H3,
  Kicker,
  LedgerCard,
  Link,
  PrimaryParagraph,
  SecondaryParagraph,
  Section,
  SectionIntro,
  ServiceClosingCockpit,
  ServiceFaqSection,
  ServiceHeroCockpit,
  type ServiceHeroCockpitCopy,
  ServiceRelatedGuides,
  type ServiceRelatedGuidesContent,
} from "@components";
import { Check } from "lucide-react";
import { type JSX } from "react";
import { useTranslation } from "react-i18next";

import {
  AuditReportSampleDossier,
  type DossierItem,
} from "./AuditReportSampleDossier";

interface ClosingContent {
  actions: {
    ctaLabel: string
    description: string
    eyebrow: string
    target: "audit360" | "cost" | "vendor"
    title: string
  }[]
  eyebrow: string
  ndaLabel: string
  ndaLead: string
  title: string
}

interface CrossLinkContent {
  advisoryLabel: string
  contactLabel: string
  description: string
  eyebrow: string
  title: string
}

interface DossierContent {
  badge: string
  eyebrow: string
  footnote: string
  items: DossierItem[]
  lead: string
  title: string
}

interface FaqContent {
  eyebrow: string
  items: { answer: string, question: string }[]
  title: string
}

interface IndependenceContent {
  eyebrow: string
  lead: string
  points: string[]
  title: string
}

interface ProofContent {
  caseDescription: string
  caseTitle: string
  commercialNote: string
  eyebrow: string
  lead: string
  metrics: {
    label: string
    value: string
  }[]
  note: string
  patterns: string[]
  patternsTitle: string
  stack: string[]
  stackTitle: string
  title: string
}

interface SituationsContent {
  eyebrow: string
  items: {
    description: string
    label: string
    title: string
  }[]
  lead: string
  title: string
}

const Page = (): JSX.Element => {
  const { t } = useTranslation("serviceAudit");
  const hero = t("hero", { returnObjects: true }) as ServiceHeroCockpitCopy;
  const situations = t("situations", { returnObjects: true }) as SituationsContent;
  const dossier = t("dossier", { returnObjects: true }) as DossierContent;
  const proof = t("proof", { returnObjects: true }) as ProofContent;
  const independence = t("independence", { returnObjects: true }) as IndependenceContent;
  const faq = t("faq", { returnObjects: true }) as FaqContent;
  const relatedGuides = t("relatedGuides", { returnObjects: true }) as ServiceRelatedGuidesContent;
  const crossLink = t("crossLink", { returnObjects: true }) as CrossLinkContent;
  const closing = t("closing", { returnObjects: true }) as ClosingContent;

  const closingHrefs: Record<
    ClosingContent["actions"][number]["target"],
    string
  > = {
    audit360: "/wycena?t=audit&p=audit_360",
    cost: "/wycena?t=audit&p=cost_opt",
    vendor: "/wycena?t=audit&p=vendor_verify",
  };

  return (
    <Content>
      <Section density="hero">
        <ServiceHeroCockpit
          copy={hero}
          serviceId="audit"
        />
      </Section>

      <Section
        density="compact"
        surface="alt"
      >
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            eyebrow={situations.eyebrow}
            lead={situations.lead}
            title={situations.title}
          />
          <div className="
            grid gap-4
            lg:grid-cols-3
          "
          >
            {
              situations.items.map(item => (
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
            eyebrow={dossier.eyebrow}
            lead={dossier.lead}
            title={dossier.title}
          />
          <AuditReportSampleDossier
            badge={dossier.badge}
            footnote={dossier.footnote}
            items={dossier.items}
          />
        </div>
      </Section>

      <Section
        density="compact"
        surface="alt"
      >
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            eyebrow={proof.eyebrow}
            lead={proof.lead}
            title={proof.title}
          />
          <div className="
            grid gap-4
            md:grid-cols-3
          "
          >
            {
              proof.metrics.map(metric => (
                <LedgerCard
                  className="h-full"
                  key={metric.label}
                >
                  <div className="flex h-full flex-col gap-2">
                    <span className="font-mono text-h3 font-semibold tracking-tight text-brand">
                      {metric.value}
                    </span>
                    <SecondaryParagraph>
                      {metric.label}
                    </SecondaryParagraph>
                  </div>
                </LedgerCard>
              ))
            }
          </div>
          <LedgerCard>
            <div className="flex w-full flex-col gap-4">
              <H3 className="text-h4">{proof.caseTitle}</H3>
              <SecondaryParagraph>
                {proof.caseDescription}
              </SecondaryParagraph>
              <div className="flex flex-col gap-2">
                <p className="font-mono text-[10px] tracking-wider text-ink-muted uppercase">
                  {proof.patternsTitle}
                </p>
                <ul className="flex flex-col gap-2">
                  {
                    proof.patterns.map(pattern => (
                      <li
                        className="flex gap-3 text-sm leading-6 text-ink-secondary"
                        key={pattern}
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-brand"
                        />
                        {pattern}
                      </li>
                    ))
                  }
                </ul>
              </div>
              <SecondaryParagraph>
                {proof.commercialNote}
              </SecondaryParagraph>
              <div className="flex flex-col gap-2">
                <p className="font-mono text-[10px] tracking-wider text-ink-muted uppercase">
                  {proof.stackTitle}
                </p>
                <ul className="flex flex-wrap gap-2">
                  {
                    proof.stack.map(item => (
                      <li key={item}>
                        <Badge tone="muted">{item}</Badge>
                      </li>
                    ))
                  }
                </ul>
              </div>
              <p className="text-xs leading-5 text-ink-muted">
                {proof.note}
              </p>
            </div>
          </LedgerCard>
        </div>
      </Section>

      <Section density="compact">
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            eyebrow={independence.eyebrow}
            lead={independence.lead}
            title={independence.title}
          />
          <ul className="
            grid gap-4
            md:grid-cols-2
          "
          >
            {
              independence.points.map(point => (
                <li
                  className="
                    flex gap-3 rounded-sm border border-border
                    bg-surface p-5
                  "
                  key={point}
                >
                  <Check
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-brand"
                    strokeWidth={2}
                  />
                  <span className="text-sm leading-6 text-ink-secondary">
                    {point}
                  </span>
                </li>
              ))
            }
          </ul>

          <div className="
            flex w-full flex-col gap-5 rounded-sm
            border border-brand bg-brand-soft p-6
            md:flex-row md:items-center md:justify-between
          "
          >
            <div className="flex max-w-3xl flex-col gap-2">
              <Kicker>{crossLink.eyebrow}</Kicker>
              <H3 className="text-h3">{crossLink.title}</H3>
              <PrimaryParagraph className="text-ink-secondary">
                {crossLink.description}
              </PrimaryParagraph>
            </div>
            <div className="
              flex flex-col gap-3
              sm:flex-row
              md:shrink-0
            "
            >
              <Link
                href={t("paths:serviceAdvisory")}
                variant="cta-primary"
              >
                <ActionLabel>{crossLink.advisoryLabel}</ActionLabel>
              </Link>
              <Link
                href={t("paths:contact")}
                variant="cta-secondary"
              >
                <ActionLabel addArrow>{crossLink.contactLabel}</ActionLabel>
              </Link>
            </div>
          </div>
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
            variant: action.target === "cost" ?
              "cta-primary" :
              "cta-cockpit-secondary",
          }))
        }
        eyebrow={closing.eyebrow}
        footer={
          (
            <div className="
              flex flex-col gap-3
              sm:flex-row sm:items-center sm:justify-between
            "
            >
              <p className="max-w-3xl text-sm leading-6 text-cockpit-muted">
                {closing.ndaLead}
              </p>
              <Link
                className="w-fit shrink-0"
                href={t("paths:contactForm")}
                variant="cta-cockpit-link"
              >
                <ActionLabel>{closing.ndaLabel}</ActionLabel>
              </Link>
            </div>
          )
        }
        surface="alt"
        title={closing.title}
      />
    </Content>
  );
};

export { Page };
