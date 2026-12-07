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
  AppDeliveryBlueprintSvg,
  type BlueprintStage,
} from "./AppDeliveryBlueprintSvg";

interface AgentContent {
  items: ArchetypeItem[]
  lead: string
  title: string
}

interface ArchetypeItem {
  description: string
  title: string
}

interface BlueprintContent {
  lead: string
  stages: BlueprintStage[]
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
    target: "calendar" | "configurator" | "safeStart"
    title: string
  }[]
  eyebrow: string
  title: string
}

interface CostsContent {
  drivers: ArchetypeItem[]
  driversTitle: string
  lead: string
  leanItems: string[]
  leanTitle: string
  title: string
}

interface FaqContent {
  items: { answer: string, question: string }[]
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
  const { t } = useTranslation("serviceMvp");
  const hero = t("hero", { returnObjects: true }) as ServiceHeroCockpitCopy;
  const archetypes = t("archetypes", { returnObjects: true }) as AgentContent;
  const blueprint = t("blueprint", { returnObjects: true }) as BlueprintContent;
  const costs = t("costs", { returnObjects: true }) as CostsContent;
  const cases = t("cases", { returnObjects: true }) as CasesContent;
  const faq = t("faq", { returnObjects: true }) as FaqContent;
  const relatedGuides = t("relatedGuides", { returnObjects: true }) as ServiceRelatedGuidesContent;
  const closing = t("closing", { returnObjects: true }) as ClosingContent;
  const calendarHref = t("paths:calendar");
  const casePaths: Record<string, string> = {
    "apetit.io": t("paths:apetitioProject"),
    "Quick Quote": t("paths:quickQuoteProject"),
  };

  return (
    <Content>
      <Section density="hero">
        <ServiceHeroCockpit
          copy={hero}
          serviceId="mvp"
        />
      </Section>

      <Section
        density="compact"
        surface="alt"
      >
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            lead={archetypes.lead}
            title={archetypes.title}
          />
          <div className="
            grid gap-4
            md:grid-cols-2
          "
          >
            {
              archetypes.items.map(item => (
                <LedgerCard key={item.title}>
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
            lead={blueprint.lead}
            title={blueprint.title}
          />
          <AppDeliveryBlueprintSvg
            lead={blueprint.lead}
            stages={blueprint.stages}
            title={blueprint.title}
          />
        </div>
      </Section>

      <Section
        density="compact"
        surface="alt"
      >
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            lead={costs.lead}
            title={costs.title}
          />
          <div className="
            grid gap-4
            lg:grid-cols-2
          "
          >
            <LedgerCard>
              <div className="flex h-full flex-col gap-4">
                <H3 className="text-h4">{costs.driversTitle}</H3>
                <ul className="flex flex-col gap-3">
                  {
                    costs.drivers.map(driver => (
                      <li key={driver.title}>
                        <H3 className="text-base">{driver.title}</H3>
                        <SecondaryParagraph>
                          {driver.description}
                        </SecondaryParagraph>
                      </li>
                    ))
                  }
                </ul>
              </div>
            </LedgerCard>
            <LedgerCard>
              <div className="flex h-full flex-col gap-4">
                <H3 className="text-h4">{costs.leanTitle}</H3>
                <ul className="flex flex-col gap-3">
                  {
                    costs.leanItems.map(item => (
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
            external: action.target === "calendar",
            eyebrow: action.eyebrow,
            href: action.target === "configurator" ?
              "/wycena?t=mvp" :
              (action.target === "safeStart" ?
                "/wycena?t=mvp&g=1" :
                calendarHref),
            title: action.title,
            trackingPlacement: action.target === "calendar" ?
              "service-mvp-closing" :
              undefined,
            variant: action.target === "configurator" ?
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
