import {
  ActionLabel,
  Badge,
  Content,
  FaqAccordion,
  H1,
  H3,
  H4,
  Kicker,
  LedgerCard,
  Link,
  MicroIcon,
  PrimaryParagraph,
  SecondaryParagraph,
  Section,
  SectionIntro,
  ServiceClosingCockpit,
  UnorderedList,
  VerifiedRecommendationsStrip,
  VideoIntroModal,
} from "@components";
import {
  Cloud,
  Database,
  Monitor,
  Server,
  ShieldCheck,
} from "lucide-react";
import { type JSX } from "react";
import { useTranslation } from "react-i18next";

interface CareerItem {
  description: string
  organization: string
  period: string
  title: string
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

interface CredentialItem {
  credentialId?: string
  date: string
  detail: string
  issuer: string
  title: string
  type: "award" | "certification"
}

interface CredentialsContent {
  career: CareerItem[]
  careerNote: string
  careerTitle: string
  credentialsLabel: string
  education: {
    degree: string
    description: string
    period: string
    title: string
  }
  educationLabel: string
  eyebrow: string
  items: CredentialItem[]
  lead: string
  title: string
}

interface FitContent {
  busFactorDescription: string
  busFactorTitle: string
  declineItems: string[]
  declineTitle: string
  eyebrow: string
  faqEyebrow: string
  faqs: { answer: string, question: string }[]
  faqTitle: string
  fitItems: string[]
  fitTitle: string
  lead: string
  title: string
}

interface HeroContent {
  avatarAlt: string
  eyebrow: string
  identity: {
    availability: string
    githubLabel: string
    linkedinLabel: string
    linksLabel: string
    role: string
  }
  lead: string
  location: string
  practice: {
    facts: string[]
    label: string
    name: string
  }
  primaryCta: {
    description: string
    label: string
  }
  title: string
  video: {
    closeLabel: string
    description: string
    title: string
    triggerLabel: string
  }
}

interface PrinciplesContent {
  eyebrow: string
  items: { description: string, title: string }[]
  lead: string
  title: string
}

interface RecommendationsContent {
  badges: string[]
  heading: string
  items: { name: string, quote: string, role: string }[]
  linkedinLabel: string
  verifiedLabel: string
}

interface StandardsContent {
  eyebrow: string
  lead: string
  pillars: {
    description: string
    items: string[]
    title: string
  }[]
  title: string
}

const STANDARD_ICONS = [
  Monitor,
  Server,
  Database,
  Cloud,
] as const;

const Page = (): JSX.Element => {
  const { t } = useTranslation("aboutMe");
  const hero = t("sections.hero", { returnObjects: true }) as HeroContent;
  const principles = t("sections.principles", { returnObjects: true }) as PrinciplesContent;
  const standards = t("sections.standards", { returnObjects: true }) as StandardsContent;
  const credentials = t("sections.credentials", { returnObjects: true }) as CredentialsContent;
  const recommendations = t("sections.recommendations", { returnObjects: true }) as RecommendationsContent;
  const fit = t("sections.fit", { returnObjects: true }) as FitContent;
  const closing = t("sections.closing", { returnObjects: true }) as ClosingContent;

  const closingHrefs: Record<
    ClosingContent["actions"][number]["target"],
    string
  > = {
    calendar: t("paths:calendar"),
    configurator: "/wycena",
    contact: t("paths:contact"),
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
            <Badge tone="neutral">{hero.location}</Badge>
            <div className="
              flex flex-col gap-3
              sm:flex-row sm:items-start
            "
            >
              <div className="flex flex-col gap-1">
                <Link
                  href="/wycena"
                  variant="cta-primary"
                >
                  <ActionLabel>{hero.primaryCta.label}</ActionLabel>
                </Link>
                <p className="max-w-xs text-xs text-ink-muted">
                  {hero.primaryCta.description}
                </p>
              </div>
              <VideoIntroModal
                {...hero.video}
                size="md"
                variant="cta-secondary"
              />
            </div>
          </div>

          <LedgerCard
            className="self-start"
            meta={hero.practice.label}
          >
            <div className="
              flex flex-col gap-4
              sm:flex-row
            "
            >
              <img
                alt={hero.avatarAlt}
                className="
                  h-auto w-[176px] shrink-0 rounded-sm border
                  border-border object-cover
                "
                decoding="async"
                height={724}
                src="/avatar.webp"
                width={1086}
              />
              <div className="flex flex-col gap-2">
                <Kicker>{hero.identity.role}</Kicker>
                <p className="font-heading text-base font-semibold text-ink">
                  {hero.practice.name}
                </p>
                <ul className="flex flex-col gap-1.5">
                  {
                    hero.practice.facts.map(fact => (
                      <li
                        className="flex gap-2 text-xs leading-5 text-ink-secondary"
                        key={fact}
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 size-1 shrink-0 rounded-full bg-brand"
                        />
                        {fact}
                      </li>
                    ))
                  }
                </ul>
                <p className="text-xs leading-5 text-ink-muted">
                  {hero.identity.availability}
                </p>
                <p className="
                  mt-1 font-mono text-[10px] tracking-wider text-ink-muted
                  uppercase
                "
                >
                  {hero.identity.linksLabel}
                </p>
                <div className="flex flex-wrap gap-4">
                  <Link
                    href={t("paths:github")}
                    rel="noopener noreferrer"
                    target="_blank"
                    variant="cta-link"
                  >
                    <ActionLabel direction="external">
                      {hero.identity.githubLabel}
                    </ActionLabel>
                  </Link>
                  <Link
                    href={t("paths:linkedin")}
                    rel="noopener noreferrer"
                    target="_blank"
                    variant="cta-link"
                  >
                    <ActionLabel direction="external">
                      {hero.identity.linkedinLabel}
                    </ActionLabel>
                  </Link>
                </div>
              </div>
            </div>
          </LedgerCard>
        </div>
      </Section>

      <Section density="compact" surface="alt">
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            eyebrow={principles.eyebrow}
            lead={principles.lead}
            title={principles.title}
          />
          <div className="max-w-4xl">
            <ol className="flex flex-col divide-y divide-border">
              {
                principles.items.map(item => (
                  <li
                    className="
                      flex flex-col gap-1.5 py-4
                      first:pt-0
                      last:pb-0
                    "
                    key={item.title}
                  >
                    <H3 className="text-base">{item.title}</H3>
                    <SecondaryParagraph>
                      {item.description}
                    </SecondaryParagraph>
                  </li>
                ))
              }
            </ol>
          </div>
        </div>
      </Section>

      <Section
        className="scroll-mt-24"
        density="compact"
        id="standardy-technologiczne"
      >
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            eyebrow={standards.eyebrow}
            lead={standards.lead}
            title={standards.title}
          />
          <div className="
            grid gap-4
            md:grid-cols-2
          "
          >
            {
              standards.pillars.map((pillar, index) => {
                const Icon = STANDARD_ICONS[index] ?? Monitor;

                return (
                  <article
                    className="
                      flex h-full flex-col overflow-hidden rounded-sm
                      border border-border bg-surface
                    "
                    key={pillar.title}
                  >
                    <div className="
                      flex items-center justify-between gap-3 border-b
                      border-border bg-canvas-alt/55 px-5 py-3
                    "
                    >
                      <div className="flex items-center gap-3">
                        <span className="
                          flex size-8 shrink-0 items-center justify-center
                          rounded-sm border border-brand-border bg-brand-soft text-brand
                        "
                        >
                          <Icon
                            aria-hidden="true"
                            className="size-4"
                            strokeWidth={1.75}
                          />
                        </span>
                        <H3 className="text-h4">{pillar.title}</H3>
                      </div>
                      <span className="font-mono text-xs font-semibold text-brand">
                        {
                          String(index + 1)
                            .padStart(
                              2,
                              "0",
                            )
                        }
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col gap-3 p-5">
                      <SecondaryParagraph>
                        {pillar.description}
                      </SecondaryParagraph>
                      <ul className="
                        mt-auto flex flex-wrap gap-2 border-t
                        border-dashed border-border pt-3.5
                      "
                      >
                        {
                          pillar.items.map(item => (
                            <li key={item}>
                              <Badge tone="muted">{item}</Badge>
                            </li>
                          ))
                        }
                      </ul>
                    </div>
                  </article>
                );
              })
            }
          </div>
        </div>
      </Section>

      <Section
        className="scroll-mt-24"
        density="compact"
        id="sciezka-i-certyfikaty"
        surface="alt"
      >
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            eyebrow={credentials.eyebrow}
            lead={credentials.lead}
            title={credentials.title}
          />
          <div className="
            grid gap-8
            lg:grid-cols-2
          "
          >
            <div className="flex flex-col gap-4">
              <H3 className="text-h4">{credentials.educationLabel}</H3>
              <LedgerCard highlight>
                <div className="flex flex-col gap-2">
                  <p className="font-mono text-xs text-brand">
                    {credentials.education.period}
                  </p>
                  <p className="font-heading text-base font-semibold text-ink">
                    {credentials.education.title}
                  </p>
                  <p className="text-sm font-medium text-ink-secondary">
                    {credentials.education.degree}
                  </p>
                  <SecondaryParagraph>
                    {credentials.education.description}
                  </SecondaryParagraph>
                </div>
              </LedgerCard>
              <H3 className="mt-2 text-h4">{credentials.credentialsLabel}</H3>
              {
                credentials.items.map(item => (
                  <LedgerCard
                    key={item.title}
                    meta={`${item.issuer} // ${item.date}`}
                  >
                    <div className="flex flex-col gap-2">
                      <H4 className="text-base">{item.title}</H4>
                      <SecondaryParagraph>
                        {item.detail}
                      </SecondaryParagraph>
                      {
                        item.credentialId && (
                          <p className="font-mono text-xs break-all text-ink-muted">
                            {item.credentialId}
                          </p>
                        )
                      }
                    </div>
                  </LedgerCard>
                ))
              }
            </div>

            <div className="flex flex-col gap-4">
              <H3 className="text-h4">{credentials.careerTitle}</H3>
              <ol className="flex flex-col divide-y divide-border">
                {
                  credentials.career.map(item => (
                    <li
                      className="
                        flex flex-col gap-1.5 py-4
                        first:pt-0
                        last:pb-0
                      "
                      key={`${item.period}-${item.title}`}
                    >
                      <p className="font-mono text-xs font-semibold text-brand">
                        {item.period}
                      </p>
                      <H4 className="text-base">{item.title}</H4>
                      <p className="text-sm font-medium text-ink-secondary">
                        {item.organization}
                      </p>
                      <SecondaryParagraph>
                        {item.description}
                      </SecondaryParagraph>
                    </li>
                  ))
                }
              </ol>
              <p className="text-xs leading-5 text-ink-muted">
                {credentials.careerNote}
              </p>
            </div>
          </div>
          {
            recommendations.items.length > 0 && (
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
            )
          }
        </div>
      </Section>

      <Section density="compact">
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            eyebrow={fit.eyebrow}
            lead={fit.lead}
            title={fit.title}
          />
          <div className="
            grid gap-4
            md:grid-cols-2
          "
          >
            <LedgerCard
              className="h-full border-t-2 border-t-brand"
              meta={fit.fitTitle}
            >
              <UnorderedList
                items={fit.fitItems}
                list="checkmark"
                variant="secondary"
              />
            </LedgerCard>
            <LedgerCard
              className="h-full border-t-2 border-t-error/70"
              meta={fit.declineTitle}
            >
              <UnorderedList
                items={fit.declineItems}
                list="cross"
                variant="secondary"
              />
            </LedgerCard>
          </div>
          <LedgerCard>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <MicroIcon icon={ShieldCheck} />
                <H3 className="text-h4">{fit.busFactorTitle}</H3>
              </div>
              <SecondaryParagraph>
                {fit.busFactorDescription}
              </SecondaryParagraph>
            </div>
          </LedgerCard>

        </div>
      </Section>

      <Section
        density="compact"
        id="faq"
        surface="alt"
      >
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            eyebrow={fit.faqEyebrow}
            title={fit.faqTitle}
          />
          <FaqAccordion
            idPrefix="about-faq"
            items={fit.faqs}
          />
        </div>
      </Section>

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
              "about-closing" :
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
