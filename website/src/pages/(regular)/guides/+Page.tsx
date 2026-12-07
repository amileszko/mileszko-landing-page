import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  CockpitPanel,
  Content,
  GuideAuthorCard,
  Guides,
  H1,
  H2,
  Link,
  MonoLabel,
  PrimaryParagraph,
  Section,
  SmallBlock,
} from "@components";
import { ChevronDown } from "lucide-react";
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
    linkLabel: string
    title: string
  }
  author: {
    avatarAlt: string
    certification: string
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
      <Section density="hero" divider>
        <div className="flex max-w-4xl flex-col gap-4">
          <MonoLabel>{content.hero.eyebrow}</MonoLabel>
          <H1>{content.hero.title}</H1>
          <PrimaryParagraph className="text-ink-secondary">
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
        divider
        id="przewodniki"
      >
        <Guides
          allLabel={content.filters.allLabel}
          articlesTitle={content.articles.title}
          categories={content.filters.categories}
          emptyLabel={content.articles.empty}
          linkLabel={content.articles.linkLabel}
        />
      </Section>

      <Section density="compact">
        <GuideAuthorCard
          author={content.author}
          githubHref={t("paths:github")}
          linkedinHref={t("paths:linkedin")}
          title={content.article.authorTitle}
        />
      </Section>

      <Section
        density="compact"
        id="faq"
        surface="alt"
      >
        <div className="flex w-full flex-col gap-6">
          <H2>{content.faq.title}</H2>
          <Accordion>
            {
              content.faq.items.map((item, index) => (
                <AccordionItem
                  className="border-b border-border"
                  key={item.question}
                  value={`guides-faq-${index}`}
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

      <Section density="compact">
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
              {content.closing.primaryLabel}
            </Link>
            <Link
              href={t("paths:contact")}
              size="md"
              variant="cta-cockpit-secondary"
            >
              {content.closing.secondaryLabel}
            </Link>
          </div>
        </CockpitPanel>
      </Section>
    </Content>
  );
};

export { Page };
