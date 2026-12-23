import {
  ActionArrow,
  Badge,
  Content,
  H3,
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
import { type JSX } from "react";
import { useTranslation } from "react-i18next";

import {
  type CtoEconomicsColumn,
  CtoEconomicsLedger,
} from "./CtoEconomicsLedger";

interface ClosingContent {
  actions: {
    ctaLabel: string
    description: string
    eyebrow: string
    target: "calendar" | "consult" | "retainer"
    title: string
  }[]
  eyebrow: string
  title: string
}

interface CollaborationContent {
  eyebrow: string
  items: {
    description: string
    title: string
  }[]
  lead: string
  note: string
  title: string
}

interface EconomicsContent {
  columns: CtoEconomicsColumn[]
  eyebrow: string
  footnote: string
  lead: string
  title: string
}

interface FaqContent {
  eyebrow: string
  items: { answer: string, question: string }[]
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

interface TrackRecordContent {
  cases: string[]
  casesTitle: string
  description: string
  eyebrow: string
  lead: string
  note: string
  stack: string[]
  stackTitle: string
  title: string
}

const Page = (): JSX.Element => {
  const { t } = useTranslation("serviceAdvisory");
  const hero = t("hero", { returnObjects: true }) as ServiceHeroCockpitCopy;
  const scenarios = t("scenarios", { returnObjects: true }) as ScenariosContent;
  const economics = t("economics", { returnObjects: true }) as EconomicsContent;
  const collaboration = t("collaboration", { returnObjects: true }) as CollaborationContent;
  const trackRecord = t("trackRecord", { returnObjects: true }) as TrackRecordContent;
  const faq = t("faq", { returnObjects: true }) as FaqContent;
  const relatedGuides = t("relatedGuides", { returnObjects: true }) as ServiceRelatedGuidesContent;
  const relatedServices = t("relatedServices", { returnObjects: true }) as ServiceRelatedServicesContent;
  const closing = t("closing", { returnObjects: true }) as ClosingContent;

  const closingHrefs: Record<
    ClosingContent["actions"][number]["target"],
    string
  > = {
    calendar: t("paths:calendar"),
    consult: "/wycena?t=advisory&e=consult_90m",
    retainer: "/wycena?t=advisory&e=advisor_10h",
  };

  const caseLinks: Record<string, string> = {
    "apetit.io": t("paths:apetitioProject"),
    "Quick Quote": t("paths:quickQuoteProject"),
    "Retrivis": t("paths:retrivisProject"),
  };

  return (
    <Content>
      <Section density="hero">
        <ServiceHeroCockpit
          copy={hero}
          serviceId="advisory"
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
            md:grid-cols-2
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
            eyebrow={economics.eyebrow}
            lead={economics.lead}
            title={economics.title}
          />
          <CtoEconomicsLedger
            columns={economics.columns}
            footnote={economics.footnote}
          />
        </div>
      </Section>

      <Section
        density="compact"
        surface="alt"
      >
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            eyebrow={collaboration.eyebrow}
            lead={collaboration.lead}
            title={collaboration.title}
          />
          <ol className="
            grid gap-4
            md:grid-cols-2
          "
          >
            {
              collaboration.items.map((item, index) => (
                <li
                  className="
                    flex gap-4 rounded-sm border border-border
                    bg-surface p-5
                  "
                  key={item.title}
                >
                  <span className="font-mono text-xs font-semibold tracking-wider text-brand">
                    {
                      String(index + 1)
                        .padStart(2, "0")
                    }
                  </span>
                  <div className="flex flex-col gap-1">
                    <H3 className="text-base">{item.title}</H3>
                    <SecondaryParagraph>
                      {item.description}
                    </SecondaryParagraph>
                  </div>
                </li>
              ))
            }
          </ol>
          <p className="max-w-3xl text-xs leading-5 text-ink-muted">
            {collaboration.note}
          </p>
        </div>
      </Section>

      <Section
        density="compact"
      >
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            eyebrow={trackRecord.eyebrow}
            lead={trackRecord.lead}
            title={trackRecord.title}
          />
          <LedgerCard>
            <div className="flex w-full flex-col gap-4">
              <SecondaryParagraph>
                {trackRecord.description}
              </SecondaryParagraph>
              <div className="flex flex-col gap-2">
                <p className="font-mono text-[10px] tracking-wider text-ink-muted uppercase">
                  {trackRecord.stackTitle}
                </p>
                <ul className="flex flex-wrap gap-2">
                  {
                    trackRecord.stack.map(item => (
                      <li key={item}>
                        <Badge tone="muted">{item}</Badge>
                      </li>
                    ))
                  }
                </ul>
              </div>
              <div className="flex flex-col gap-2">
                <p className="font-mono text-[10px] tracking-wider text-ink-muted uppercase">
                  {trackRecord.casesTitle}
                </p>
                <ul className="flex flex-wrap gap-2">
                  {
                    trackRecord.cases.map(item => (
                      <li key={item}>
                        <Link
                          href={caseLinks[item]}
                          variant="chip-link"
                        >
                          {item}
                          <ActionArrow />
                        </Link>
                      </li>
                    ))
                  }
                </ul>
              </div>
              <p className="text-xs leading-5 text-ink-muted">
                {trackRecord.note}
              </p>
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
            external: action.target === "calendar",
            eyebrow: action.eyebrow,
            href: closingHrefs[action.target],
            title: action.title,
            trackingPlacement: action.target === "calendar" ?
              "service-advisory-closing" :
              undefined,
            variant: action.target === "consult" ?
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
