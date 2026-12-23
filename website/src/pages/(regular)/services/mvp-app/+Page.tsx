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
import { Building2, Layers, Sparkles, Workflow } from "lucide-react";
import { type JSX } from "react";
import { useTranslation } from "react-i18next";

import {
  AppDeliveryBlueprintSvg,
  type BlueprintStage,
} from "./AppDeliveryBlueprintSvg";

interface AgentContent {
  eyebrow: string
  items: ArchetypeItem[]
  lead: string
  title: string
}

interface ArchetypeItem {
  description: string
  title: string
}

interface BlueprintContent {
  eyebrow: string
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
  eyebrow: string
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
  eyebrow: string
  lead: string
  leanItems: string[]
  leanTitle: string
  techLinkLabel: string
  techNote: string
  title: string
}

interface FaqContent {
  eyebrow: string
  items: { answer: string, question: string }[]
  title: string
}

const ARCHETYPE_ICONS = [
  Building2,
  Workflow,
  Layers,
  Sparkles,
] as const;

const Page = (): JSX.Element => {
  const { t } = useTranslation("serviceMvp");
  const hero = t("hero", { returnObjects: true }) as ServiceHeroCockpitCopy;
  const archetypes = t("archetypes", { returnObjects: true }) as AgentContent;
  const blueprint = t("blueprint", { returnObjects: true }) as BlueprintContent;
  const costs = t("costs", { returnObjects: true }) as CostsContent;
  const cases = t("cases", { returnObjects: true }) as CasesContent;
  const faq = t("faq", { returnObjects: true }) as FaqContent;
  const relatedGuides = t("relatedGuides", { returnObjects: true }) as ServiceRelatedGuidesContent;
  const relatedServices = t("relatedServices", { returnObjects: true }) as ServiceRelatedServicesContent;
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
            eyebrow={archetypes.eyebrow}
            lead={archetypes.lead}
            title={archetypes.title}
          />
          <div className="
            grid gap-4
            md:grid-cols-2
          "
          >
            {
              archetypes.items.map((item, index) => (
                <LedgerCard key={item.title}>
                  <div className="flex h-full flex-col gap-3">
                    <IndexedCardHeader
                      icon={ARCHETYPE_ICONS[index] ?? Building2}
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
            eyebrow={blueprint.eyebrow}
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
            eyebrow={costs.eyebrow}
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

          <div className="
            flex flex-col gap-3 border-t border-border
            pt-5
            sm:flex-row sm:items-center sm:justify-between
          "
          >
            <p className="max-w-3xl text-sm leading-6 text-ink-secondary">
              {costs.techNote}
            </p>
            <Link
              className="w-fit shrink-0"
              href={t("paths:aboutMeStandards")}
              variant="cta-link"
            >
              <ActionLabel>{costs.techLinkLabel}</ActionLabel>
            </Link>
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
                  href={casePaths[item.title] ?? t("paths:projects")}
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
            href: action.target === "configurator" ?
              "/wycena?t=mvp" :
              (action.target === "safeStart" ?
                "/wycena?t=mvp&s=blueprint_only" :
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
        surface="alt"
        title={closing.title}
      />
    </Content>
  );
};

export { Page };
