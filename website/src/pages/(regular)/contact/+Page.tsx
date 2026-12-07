import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  CockpitPanel,
  ContactForm,
  Content,
  H1,
  H2,
  H3,
  LedgerCard,
  Link,
  MediumBlock,
  MonoLabel,
  PrimaryParagraph,
  SecondaryParagraph,
  Section,
  SmallBlock,
  TextLink,
} from "@components";
import { Briefcase, ChevronDown, GitBranch, Mail } from "lucide-react";
import { type JSX } from "react";
import { Trans, useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import { trackBookCallClick } from "../../../utils/gtmUtils";

interface BookingContent {
  description: string
  details: BookingDetail[]
  eyebrow: string
  link: {
    description: string
    title: string
  }
  privacyNotice: string
  title: string
}

interface BookingDetail {
  label: string
  value: string
}

interface BriefContent {
  description: string
  eyebrow: string
  title: string
}

interface CompanyContent {
  addressLines: string[]
  companyName: string
  eyebrow: string
  lead: string
  links: ContactChannel[]
  linksLabel: string
  nip: string
  nipLabel: string
  recordsLabel: string
  title: string
}

interface ContactChannel {
  id: "email" | "github" | "linkedin"
  label: string
  value: string
}

interface FaqContent {
  eyebrow: string
  items: FaqItem[]
  title: string
}

interface FaqItem {
  answer: string
  question: string
}

interface HeroContent {
  eyebrow: string
  lead: string
  title: string
  triage: {
    ctaLabel: string
    description: string
    label: string
  }
}

const CHANNEL_ICONS = {
  email: Mail,
  github: GitBranch,
  linkedin: Briefcase,
} as const;

const Page = (): JSX.Element => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );

  const hero = t(
    "contact:sections.hero",
    { returnObjects: true },
  ) as HeroContent;
  const brief = t(
    "contact:sections.brief",
    { returnObjects: true },
  ) as BriefContent;
  const booking = t(
    "contact:sections.booking",
    { returnObjects: true },
  ) as BookingContent;
  const company = t(
    "contact:sections.company",
    { returnObjects: true },
  ) as CompanyContent;
  const faq = t(
    "contact:sections.faq",
    { returnObjects: true },
  ) as FaqContent;

  const getChannelHref = (channelId: ContactChannel["id"]) =>
    channelId === "email" ?
      `mailto:${t("paths:email")}` :
      t(`paths:${channelId}`);

  return (
    <Content>
      <Section density="hero" divider>
        <div className="flex w-full flex-col gap-6">
          <div className="flex max-w-3xl flex-col gap-4">
            <MonoLabel>{hero.eyebrow}</MonoLabel>
            <H1>{hero.title}</H1>
            <PrimaryParagraph className="text-ink-secondary">
              {hero.lead}
            </PrimaryParagraph>
          </div>

          <div className="
            flex w-full flex-col gap-4 rounded-sm
            border border-border bg-canvas-alt px-4 py-4
            sm:flex-row sm:items-center sm:justify-between
            md:px-6
          "
          >
            <div className="flex flex-col gap-1">
              <MonoLabel>{hero.triage.label}</MonoLabel>
              <p className="text-sm leading-6 text-ink">
                {hero.triage.description}
              </p>
            </div>
            <Link
              className="
                w-full shrink-0
                sm:w-auto
              "
              href={t("paths:pricingConfigurator")}
              size="sm"
              variant="cta-secondary"
            >
              {hero.triage.ctaLabel}
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </Section>

      <Section
        className="scroll-mt-24"
        density="compact"
        id="formularz"
      >
        <div className="
          grid w-full gap-6
          lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start
        "
        >
          <LedgerCard
            className="self-start"
            meta={brief.eyebrow}
          >
            <MediumBlock>
              <SmallBlock>
                <H2>{brief.title}</H2>
                <SecondaryParagraph>{brief.description}</SecondaryParagraph>
              </SmallBlock>

              <ContactForm />
            </MediumBlock>
          </LedgerCard>

          <div className="flex flex-col gap-6">
            <CockpitPanel tab={booking.eyebrow}>
              <div className="flex flex-col gap-1">
                <H2 className="
                  text-h3 text-cockpit-ink
                  md:text-h3
                "
                >
                  {booking.title}
                </H2>
                <p className="text-sm leading-6 text-cockpit-muted">
                  {booking.description}
                </p>
              </div>

              <dl className="
                mt-5 flex flex-col divide-y divide-cockpit-border
                border-y border-cockpit-border
              "
              >
                {
                  booking.details.map(detail => (
                    <div
                      className="flex items-center justify-between gap-4 py-2.5"
                      key={detail.label}
                    >
                      <dt className="font-mono text-[10px] tracking-wider text-cockpit-muted uppercase">
                        {detail.label}
                      </dt>
                      <dd className="text-right text-sm font-semibold text-cockpit-ink">
                        {detail.value}
                      </dd>
                    </div>
                  ))
                }
              </dl>

              <Link
                className="mt-5 w-full"
                href={t("paths:calendar")}
                onClick={
                  () => {
                    trackBookCallClick("contact-booking");
                  }
                }
                rel="noopener noreferrer"
                size="md"
                target="_blank"
                variant="cta-primary"
              >
                {booking.link.title}
                <span aria-hidden="true">↗</span>
              </Link>

              <p className="mt-3 text-xs leading-relaxed text-cockpit-muted">
                <Trans
                  components={
                    {
                      privacyPolicyLink: (
                        <TextLink
                          className="
                            text-brand-bright decoration-brand-bright/40
                            hover:text-brand-bright hover:decoration-brand-bright
                          "
                          href={t("paths:privacyPolicy")}
                        />
                      ),
                    }
                  }
                  i18nKey="contact:sections.booking.privacyNotice"
                  t={t}
                />
              </p>
            </CockpitPanel>

            <LedgerCard meta={company.eyebrow}>
              <SmallBlock>
                <H3>{company.title}</H3>
                <SecondaryParagraph>{company.lead}</SecondaryParagraph>
              </SmallBlock>

              <div className="mt-5 flex flex-col gap-2">
                <MonoLabel>{company.linksLabel}</MonoLabel>
                <div className="-my-1 flex flex-col divide-y divide-border">
                  {
                    company.links.map((channel) => {
                      const Icon = CHANNEL_ICONS[channel.id];
                      const isExternal = channel.id !== "email";

                      return (
                        <a
                          className="
                            group flex items-center justify-between gap-4
                            py-3 outline-none
                            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
                          "
                          href={getChannelHref(channel.id)}
                          key={channel.id}
                          rel={isExternal ? "noopener noreferrer" : undefined}
                          target={isExternal ? "_blank" : undefined}
                        >
                          <span className="flex items-center gap-3">
                            <Icon
                              aria-hidden="true"
                              className="size-4 text-brand"
                              strokeWidth={1.75}
                            />
                            <span className="text-sm font-semibold text-ink">
                              {channel.label}
                            </span>
                          </span>
                          <span className="
                            text-right font-mono text-xs text-ink-muted transition-colors
                            group-hover:text-brand
                          "
                          >
                            {channel.value}
                            <span aria-hidden="true">
                              {isExternal ? " ↗" : " →"}
                            </span>
                          </span>
                        </a>
                      );
                    })
                  }
                </div>
              </div>

              <div className="mt-5 border-t border-dashed border-border-strong pt-4">
                <MonoLabel>{company.recordsLabel}</MonoLabel>
                <address className="mt-2 text-sm leading-6 text-ink-secondary not-italic">
                  {company.companyName}
                  <br />
                  {
                    company.addressLines.map(line => (
                      <span key={line}>
                        {line}
                        <br />
                      </span>
                    ))
                  }
                  {`${company.nipLabel}: ${company.nip}`}
                </address>
              </div>
            </LedgerCard>
          </div>
        </div>
      </Section>

      <Section
        density="compact"
        id="faq"
        surface="alt"
      >
        <div className="flex w-full flex-col gap-6">
          <div className="flex max-w-3xl flex-col gap-2">
            <MonoLabel>{faq.eyebrow}</MonoLabel>
            <H2>{faq.title}</H2>
          </div>
          <Accordion>
            {
              faq.items.map((item, index) => (
                <AccordionItem
                  className="border-b border-border"
                  key={item.question}
                  value={`contact-faq-${index}`}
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
      </Section>
    </Content>
  );
};

export { Page };
