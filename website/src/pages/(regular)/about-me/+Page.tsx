import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Content,
  H1,
  H2,
  H3,
  H4,
  LedgerCard,
  Link,
  MonoLabel,
  PrimaryParagraph,
  SecondaryParagraph,
  Section,
  ServiceClosingCockpit,
  VerifiedRecommendationsStrip,
  VideoIntroModal,
} from "@components";
import { Check, ChevronDown, X } from "lucide-react";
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
    target: "configurator" | "contact" | "offer"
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
  careerTitle: string
  credentialsLabel: string
  education: {
    degree: string
    description: string
    period: string
    title: string
  }
  educationLabel: string
  items: CredentialItem[]
  lead: string
  title: string
}

interface FitContent {
  busFactorDescription: string
  busFactorTitle: string
  declineItems: string[]
  declineTitle: string
  faqs: { answer: string, question: string }[]
  faqTitle: string
  fitItems: string[]
  fitTitle: string
  lead: string
  title: string
}

interface HeroContent {
  avatarAlt: string
  credential: {
    detail: string
    label: string
    value: string
  }
  eyebrow: string
  identity: {
    githubLabel: string
    linkedinLabel: string
    linksLabel: string
    role: string
  }
  lead: string
  location: string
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
  items: { description: string, title: string }[]
  lead: string
  title: string
  videoDescription: string
  videoTitle: string
}

interface RecommendationsContent {
  badges: string[]
  heading: string
  items: { name: string, quote: string, role: string }[]
  linkedinLabel: string
  verifiedLabel: string
}

interface StandardsContent {
  lead: string
  pillars: {
    description: string
    items: string[]
    title: string
  }[]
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
    configurator: "/wycena",
    contact: t("paths:contact"),
    offer: t("paths:offer"),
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
                  {hero.primaryCta.label}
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
            meta={hero.credential.label}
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
                height={267}
                src="/avatar.webp"
                width={400}
              />
              <div className="flex flex-col gap-2">
                <MonoLabel className="text-brand">
                  {hero.identity.role}
                </MonoLabel>
                <p className="font-heading text-base font-semibold text-ink">
                  {hero.credential.value}
                </p>
                <p className="text-xs leading-5 text-ink-secondary">
                  {hero.credential.detail}
                </p>
                <p className="text-xs leading-5 text-ink-muted">
                  {hero.location}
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
                    {hero.identity.githubLabel}
                    <span aria-hidden="true">↗</span>
                  </Link>
                  <Link
                    href={t("paths:linkedin")}
                    rel="noopener noreferrer"
                    target="_blank"
                    variant="cta-link"
                  >
                    {hero.identity.linkedinLabel}
                    <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </div>
            </div>
          </LedgerCard>
        </div>
      </Section>

      <Section density="compact">
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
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
        surface="alt"
      >
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            lead={standards.lead}
            title={standards.title}
          />
          <div className="
            grid gap-4
            md:grid-cols-2
          "
          >
            {
              standards.pillars.map((pillar, index) => (
                <LedgerCard
                  className="h-full"
                  key={pillar.title}
                  meta={
                    String(index + 1)
                      .padStart(2, "0")
                  }
                >
                  <div className="flex h-full flex-col gap-3">
                    <H3 className="text-h4">{pillar.title}</H3>
                    <SecondaryParagraph>
                      {pillar.description}
                    </SecondaryParagraph>
                    <ul className="mt-auto flex flex-wrap gap-2">
                      {
                        pillar.items.map(item => (
                          <li key={item}>
                            <Badge tone="neutral">{item}</Badge>
                          </li>
                        ))
                      }
                    </ul>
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
        id="sciezka-i-certyfikaty"
      >
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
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
            </div>
          </div>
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
        </div>
      </Section>

      <Section
        density="compact"
        surface="alt"
      >
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            lead={fit.lead}
            title={fit.title}
          />
          <div className="
            grid gap-4
            md:grid-cols-2
          "
          >
            <LedgerCard className="h-full">
              <div className="flex h-full flex-col gap-3">
                <H3 className="text-h4">{fit.fitTitle}</H3>
                <ul className="flex flex-col gap-3">
                  {
                    fit.fitItems.map(item => (
                      <li
                        className="flex gap-3 text-sm leading-6 text-ink-secondary"
                        key={item}
                      >
                        <Check
                          aria-hidden="true"
                          className="mt-1 size-4 shrink-0 text-brand"
                          strokeWidth={2}
                        />
                        {item}
                      </li>
                    ))
                  }
                </ul>
              </div>
            </LedgerCard>
            <LedgerCard className="h-full">
              <div className="flex h-full flex-col gap-3">
                <H3 className="text-h4">{fit.declineTitle}</H3>
                <ul className="flex flex-col gap-3">
                  {
                    fit.declineItems.map(item => (
                      <li
                        className="flex gap-3 text-sm leading-6 text-ink-secondary"
                        key={item}
                      >
                        <X
                          aria-hidden="true"
                          className="mt-1 size-4 shrink-0 text-ink-muted"
                          strokeWidth={2}
                        />
                        {item}
                      </li>
                    ))
                  }
                </ul>
              </div>
            </LedgerCard>
          </div>
          <LedgerCard>
            <div className="flex flex-col gap-2">
              <H3 className="text-h4">{fit.busFactorTitle}</H3>
              <SecondaryParagraph>
                {fit.busFactorDescription}
              </SecondaryParagraph>
            </div>
          </LedgerCard>

          <div className="flex flex-col gap-4">
            <H3>{fit.faqTitle}</H3>
            <Accordion>
              {
                fit.faqs.map((item, index) => (
                  <AccordionItem
                    className="border-b border-border"
                    key={item.question}
                    value={`about-faq-${index}`}
                  >
                    <AccordionTrigger className="
                      group flex w-full items-center justify-between
                      gap-4 py-4 text-left font-heading text-h4
                      font-semibold text-ink transition-colors
                      hover:text-brand
                      focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
                    "
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className="
                          size-4 shrink-0 text-ink-muted transition-transform
                          group-data-[state=open]:rotate-180
                        "
                        strokeWidth={2}
                      />
                    </AccordionTrigger>
                    <AccordionContent className="pb-4 text-sm leading-6 text-ink-secondary">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))
              }
            </Accordion>
          </div>
        </div>
      </Section>

      <ServiceClosingCockpit
        actions={
          closing.actions.map(action => ({
            ctaLabel: action.ctaLabel,
            description: action.description,
            eyebrow: action.eyebrow,
            href: closingHrefs[action.target],
            title: action.title,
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
