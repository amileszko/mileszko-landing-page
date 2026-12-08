import {
  ActionLabel,
  Badge,
  CockpitPanel,
  Content,
  H1,
  H2,
  H3,
  H4,
  Kicker,
  LedgerCard,
  Link,
  MediumBlock,
  MonoLabel,
  PrimaryParagraph,
  SecondaryParagraph,
  Section,
  SectionIntro,
  SmallBlock,
  UnorderedList,
} from "@components";
import { Calendar, Download, Mail } from "lucide-react";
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
            <Kicker>{hero.eyebrow}</Kicker>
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
                  <Download
                    aria-hidden="true"
                    className="size-4 shrink-0"
                    strokeWidth={1.75}
                  />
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
                  <ActionLabel addArrow direction="external">
                    {hero.secondaryCta.label}
                  </ActionLabel>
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
              <ActionLabel>{hero.emailCta.label}</ActionLabel>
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
              divide-border border-t border-border
            "
            >
              {
                summary.facts.map(fact => (
                  <div
                    className="
                      flex flex-col gap-0.5 py-2.5
                      last:pb-0
                    "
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
          <SectionIntro
            eyebrow={experience.eyebrow}
            lead={experience.lead}
            title={experience.title}
          />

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
                            tone="muted"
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
        id="kwalifikacje"
      >
        <div className="
          grid w-full gap-6
          lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start
        "
        >
          <div className="flex flex-col gap-4">
            <SectionIntro
              eyebrow={credentials.eyebrow}
              title={credentials.title}
            />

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

      <Section density="compact" surface="alt">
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
                const ActionIcon = isCalendar ?
                  Calendar :
                  (isCv ? Download : Mail);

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
                    {
                      isCalendar ?
                        (
                          <ActionLabel addArrow direction="external">
                            {action.label}
                          </ActionLabel>
                        ) :
                        (
                          <>
                            <ActionIcon
                              aria-hidden="true"
                              className="size-4 shrink-0"
                              strokeWidth={1.75}
                            />
                            {action.label}
                          </>
                        )
                    }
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
