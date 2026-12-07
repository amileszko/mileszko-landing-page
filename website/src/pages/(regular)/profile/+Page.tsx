import {
  Badge,
  CockpitPanel,
  Content,
  H1,
  H2,
  H3,
  H4,
  LedgerCard,
  Link,
  MediumBlock,
  MonoLabel,
  PrimaryParagraph,
  SecondaryParagraph,
  Section,
  SmallBlock,
  UnorderedList,
} from "@components";
import { type JSX } from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import { trackBookCallClick } from "../../../utils/gtmUtils";

interface ClosingAction {
  label: string
  target: "calendar" | "cv" | "email"
}

interface ClosingContent {
  actions: ClosingAction[]
  eyebrow: string
  lead: string
  title: string
}

interface CredentialItem {
  credentialId: string
  detail: string
  issuer: string
  period: string
  title: string
  type: "award" | "certification"
}

interface CredentialsContent {
  credentialIdLabel: string
  education: {
    degree: string
    detail: string
    label: string
    period: string
    school: string
  }
  eyebrow: string
  items: CredentialItem[]
  itemsLabel: string
  title: string
}

interface ExperienceContent {
  eyebrow: string
  items: ExperienceItem[]
  lead: string
  title: string
}

interface ExperienceItem {
  description: string
  highlights: string[]
  location: string
  organization: string
  period: string
  role: string
  tech: string[]
}

interface HeroContent {
  emailCta: {
    label: string
  }
  eyebrow: string
  lead: string
  primaryCta: {
    description: string
    label: string
  }
  secondaryCta: {
    description: string
    label: string
  }
  title: string
  unlistedNote: string
}

interface SummaryContent {
  eyebrow: string
  facts: {
    label: string
    value: string
  }[]
  lead: string
  title: string
}

const Page = (): JSX.Element => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );

  const hero = t(
    "profile:sections.hero",
    { returnObjects: true },
  ) as HeroContent;
  const summary = t(
    "profile:sections.summary",
    { returnObjects: true },
  ) as SummaryContent;
  const experience = t(
    "profile:sections.experience",
    { returnObjects: true },
  ) as ExperienceContent;
  const credentials = t(
    "profile:sections.credentials",
    { returnObjects: true },
  ) as CredentialsContent;
  const closing = t(
    "profile:sections.closing",
    { returnObjects: true },
  ) as ClosingContent;

  const actionHrefs: Record<ClosingAction["target"], string> = {
    calendar: t("paths:calendar"),
    cv: t("paths:cv"),
    email: `mailto:${t("paths:email")}`,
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
            <MonoLabel>{hero.eyebrow}</MonoLabel>
            <H1>{hero.title}</H1>
            <PrimaryParagraph className="max-w-2xl text-ink-secondary">
              {hero.lead}
            </PrimaryParagraph>

            <p className="
              w-full border-l-2 border-l-brand pl-4 text-sm
              leading-6 text-ink-secondary
            "
            >
              {hero.unlistedNote}
            </p>

            <div className="
              flex flex-col gap-4
              sm:flex-row sm:items-start
            "
            >
              <div className="flex flex-col gap-1">
                <Link
                  download
                  href={t("paths:cv")}
                  size="lg"
                  variant="cta-primary"
                >
                  {hero.primaryCta.label}
                </Link>
                <p className="max-w-xs text-xs text-ink-muted">
                  {hero.primaryCta.description}
                </p>
              </div>
              <div className="flex flex-col gap-1">
                <Link
                  href={t("paths:calendar")}
                  onClick={
                    () => {
                      trackBookCallClick("profile-hero");
                    }
                  }
                  rel="noopener noreferrer"
                  size="lg"
                  target="_blank"
                  variant="cta-secondary"
                >
                  {hero.secondaryCta.label}
                </Link>
                <p className="max-w-xs text-xs text-ink-muted">
                  {hero.secondaryCta.description}
                </p>
              </div>
            </div>

            <Link
              className="w-fit"
              href={`mailto:${t("paths:email")}`}
              variant="cta-link"
            >
              {hero.emailCta.label}
              <span aria-hidden="true"> →</span>
            </Link>
          </div>

          <LedgerCard
            className="self-start"
            meta={summary.eyebrow}
          >
            <SmallBlock>
              <H2 className="text-h3">{summary.title}</H2>
              <SecondaryParagraph>{summary.lead}</SecondaryParagraph>
            </SmallBlock>

            <dl className="
              mt-5 flex w-full flex-col divide-y
              divide-border border-y border-border
            "
            >
              {
                summary.facts.map(fact => (
                  <div
                    className="flex flex-col gap-0.5 py-2.5"
                    key={fact.label}
                  >
                    <dt className="font-mono text-[10px] tracking-wider text-ink-muted uppercase">
                      {fact.label}
                    </dt>
                    <dd className="text-sm font-medium text-ink">
                      {fact.value}
                    </dd>
                  </div>
                ))
              }
            </dl>
          </LedgerCard>
        </div>
      </Section>

      <Section
        className="scroll-mt-24"
        density="compact"
        id="doswiadczenie"
        surface="alt"
      >
        <div className="flex w-full flex-col gap-6">
          <div className="flex max-w-3xl flex-col gap-2">
            <MonoLabel>{experience.eyebrow}</MonoLabel>
            <H2>{experience.title}</H2>
            <SecondaryParagraph>{experience.lead}</SecondaryParagraph>
          </div>

          <div className="flex w-full flex-col gap-4">
            {
              experience.items.map(item => (
                <LedgerCard
                  key={`${item.organization}-${item.period}`}
                  meta={item.period}
                >
                  <div className="flex w-full flex-col gap-4">
                    <div className="flex flex-col gap-1">
                      <H3>{item.role}</H3>
                      <p className="text-sm font-semibold text-brand">
                        {item.organization}
                        <span className="font-normal text-ink-muted">
                          {" // "}
                          {item.location}
                        </span>
                      </p>
                      <SecondaryParagraph>
                        {item.description}
                      </SecondaryParagraph>
                    </div>

                    <UnorderedList
                      items={item.highlights}
                      list="arrow"
                      variant="secondary"
                    />

                    <div className="flex flex-wrap gap-2">
                      {
                        item.tech.map(tech => (
                          <Badge
                            key={tech}
                            tone="neutral"
                          >
                            {tech}
                          </Badge>
                        ))
                      }
                    </div>
                  </div>
                </LedgerCard>
              ))
            }
          </div>
        </div>
      </Section>

      <Section
        className="scroll-mt-24"
        density="compact"
        divider
        id="kwalifikacje"
      >
        <div className="
          grid w-full gap-6
          lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start
        "
        >
          <div className="flex flex-col gap-4">
            <div className="flex max-w-xl flex-col gap-2">
              <MonoLabel>{credentials.eyebrow}</MonoLabel>
              <H2>{credentials.title}</H2>
            </div>

            <LedgerCard meta={credentials.education.label}>
              <SmallBlock>
                <H3 className="text-base">{credentials.education.school}</H3>
                <p className="text-sm font-semibold text-brand">
                  {credentials.education.degree}
                </p>
                <MonoLabel>{credentials.education.period}</MonoLabel>
                <SecondaryParagraph>
                  {credentials.education.detail}
                </SecondaryParagraph>
              </SmallBlock>
            </LedgerCard>
          </div>

          <div className="flex flex-col gap-4">
            <MonoLabel>{credentials.itemsLabel}</MonoLabel>

            <div className="
              grid gap-4
              sm:grid-cols-2
            "
            >
              {
                credentials.items.map(item => (
                  <LedgerCard
                    className="h-full"
                    key={item.title}
                  >
                    <SmallBlock>
                      <MonoLabel>{item.issuer}</MonoLabel>
                      <H4>{item.title}</H4>
                      {
                        item.period && (
                          <p className="font-mono text-xs text-ink-muted">
                            {item.period}
                          </p>
                        )
                      }
                      <SecondaryParagraph>
                        {item.detail}
                      </SecondaryParagraph>
                      {
                        item.credentialId && (
                          <p className="font-mono text-[10px] leading-4 break-all text-ink-muted">
                            {`${credentials.credentialIdLabel}: ${item.credentialId}`}
                          </p>
                        )
                      }
                    </SmallBlock>
                  </LedgerCard>
                ))
              }
            </div>
          </div>
        </div>
      </Section>

      <Section density="compact">
        <CockpitPanel tab={closing.eyebrow}>
          <MediumBlock>
            <H2 className="max-w-3xl text-cockpit-ink">{closing.title}</H2>
            <p className="max-w-2xl text-sm leading-6 text-cockpit-muted">
              {closing.lead}
            </p>
          </MediumBlock>

          <div className="
            mt-6 flex flex-col gap-3
            sm:flex-row
          "
          >
            {
              closing.actions.map((action) => {
                const isCalendar = action.target === "calendar";
                const isCv = action.target === "cv";

                return (
                  <Link
                    download={isCv ? true : undefined}
                    href={actionHrefs[action.target]}
                    key={action.target}
                    onClick={
                      isCalendar ?
                        () => {
                          trackBookCallClick("profile-closing");
                        } :
                        undefined
                    }
                    rel={isCalendar ? "noopener noreferrer" : undefined}
                    size="md"
                    target={isCalendar ? "_blank" : undefined}
                    variant={isCv ? "cta-primary" : "cta-cockpit-secondary"}
                  >
                    {action.label}
                  </Link>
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
