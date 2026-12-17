import {
  ActionLabel,
  CockpitPanel,
  Content,
  FaqAccordion,
  GuideAuthorCard,
  Guides,
  H1,
  H2,
  Kicker,
  Link,
  PrimaryParagraph,
  Section,
  SectionIntro,
  SmallBlock,
} from "@components";
import { type JSX } from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

interface FaqItem {
  answer: string
  question: string
}

interface HubContent {
  article: {
    authorTitle: string
  }
  articles: {
    empty: string
    eyebrow: string
    linkLabel: string
    title: string
  }
  author: {
    aboutLabel: string
    avatarAlt: string
    bio: string
    education: string
    githubLabel: string
    linkedinLabel: string
    linksLabel: string
    name: string
    role: string
  }
  closing: {
    eyebrow: string
    lead: string
    primaryLabel: string
    secondaryLabel: string
    title: string
  }
  faq: {
    eyebrow: string
    items: FaqItem[]
    title: string
  }
  filters: {
    allLabel: string
    categories: string[]
  }
  hero: {
    eyebrow: string
    lead: string
    meta: string
    title: string
  }
}

const Page = (): JSX.Element => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const content = t(
    "guides:sections",
    { returnObjects: true },
  ) as HubContent;

  return (
    <Content>
      <Section density="hero">
        <div className="flex max-w-4xl flex-col gap-4">
          <Kicker>{content.hero.eyebrow}</Kicker>
          <H1>{content.hero.title}</H1>
          <PrimaryParagraph className="max-w-3xl text-ink-secondary">
            {content.hero.lead}
          </PrimaryParagraph>
          <p className="text-sm leading-6 text-ink-muted">
            {content.hero.meta}
          </p>
        </div>
      </Section>

      <Section
        className="scroll-mt-24"
        density="compact"
        id="przewodniki"
        surface="alt"
      >
        <div className="flex w-full flex-col gap-8">
          <Guides
            allLabel={content.filters.allLabel}
            articlesEyebrow={content.articles.eyebrow}
            articlesTitle={content.articles.title}
            categories={content.filters.categories}
            emptyLabel={content.articles.empty}
            linkLabel={content.articles.linkLabel}
          />
          <GuideAuthorCard
            aboutHref={t("paths:aboutMe")}
            author={content.author}
            githubHref={t("paths:github")}
            linkedinHref={t("paths:linkedin")}
            title={content.article.authorTitle}
          />
        </div>
      </Section>

      <Section
        density="compact"
        id="faq"
      >
        <div className="flex w-full flex-col gap-6">
          <SectionIntro
            eyebrow={content.faq.eyebrow}
            title={content.faq.title}
          />
          <FaqAccordion
            idPrefix="guides-faq"
            items={content.faq.items}
          />
        </div>
      </Section>

      <Section density="compact" surface="alt">
        <CockpitPanel tab={content.closing.eyebrow}>
          <SmallBlock>
            <H2 className="max-w-3xl text-cockpit-ink">
              {content.closing.title}
            </H2>
            <p className="max-w-2xl text-sm leading-6 text-cockpit-muted">
              {content.closing.lead}
            </p>
          </SmallBlock>
          <div className="
            mt-6 flex flex-col gap-3
            sm:flex-row
          "
          >
            <Link
              href={t("paths:pricingConfigurator")}
              size="md"
              variant="cta-primary"
            >
              <ActionLabel>{content.closing.primaryLabel}</ActionLabel>
            </Link>
            <Link
              href={t("paths:contact")}
              size="md"
              variant="cta-cockpit-secondary"
            >
              <ActionLabel addArrow direction="forward">
                {content.closing.secondaryLabel}
              </ActionLabel>
            </Link>
          </div>
        </CockpitPanel>
      </Section>
    </Content>
  );
};

export { Page };
