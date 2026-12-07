import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Content,
  extractGuideHeadings,
  GuideAuthorCard,
  H1,
  H2,
  H3,
  LedgerCard,
  Link,
  MarkdownArticle,
  MonoLabel,
  PrimaryParagraph,
  SecondaryParagraph,
  Section,
  SmallBlock,
  UnorderedList,
} from "@components";
import { ChevronDown } from "lucide-react";
import { type JSX } from "react";
import { useTranslation } from "react-i18next";
import { useData } from "vike-react/useData";
import { usePageContext } from "vike-react/usePageContext";

import { type Data } from "./+data";

interface AuthorContent {
  avatarAlt: string
  certification: string
  education: string
  githubLabel: string
  linkedinLabel: string
  linksLabel: string
  name: string
  role: string
}

interface FaqItem {
  answer: string
  question: string
}

interface GuideArticle {
  category: string
  cta: {
    href: string
    title: string
  }
  date: string
  description: string
  faq: FaqItem[]
  lead: string
  readingTime: string
  title: string
  tldr: {
    items: {
      label: string
      value: string
    }[]
    takeaways: string[]
  }
}

interface GuideLabels {
  authorTitle: string
  backLabel: string
  ctaDescription: string
  ctaEyebrow: string
  ctaLabel: string
  ctaSecondaryLabel: string
  faqTitle: string
  readingTimeLabel: string
  tldrTitle: string
  tocTitle: string
  updatedLabel: string
}

const formatDate = (date: string): string => {
  const [year, month, day] = date.split("-");

  return `${day}.${month}.${year}`;
};

const Page = (): JSX.Element => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const { content } = useData<Data>();
  const guideId = usePageContext().urlPathname.split("/")[2];
  const guideContent = t(
    `guideArticles:guideArticles.${guideId}`,
    { returnObjects: true },
  ) as { article: GuideArticle };
  const labels = t(
    "guides:sections.article",
    { returnObjects: true },
  ) as GuideLabels;
  const author = t(
    "guides:sections.author",
    { returnObjects: true },
  ) as AuthorContent;
  const article = guideContent.article;
  const body = content.replace(
    /^#\s+.+\n+/u,
    "",
  );
  const [
    firstPart = "",
    ...rest
  ] = body.split("<!-- configurator-cta -->");
  const secondPart = rest.join("<!-- configurator-cta -->");
  const headings = extractGuideHeadings(body);
  const cta = (
    <LedgerCard
      className="border-brand-border bg-brand-soft"
      meta={labels.ctaEyebrow}
    >
      <SmallBlock>
        <H3>{article.cta.title}</H3>
        <SecondaryParagraph>{labels.ctaDescription}</SecondaryParagraph>
        <div className="mt-2 flex flex-wrap items-center gap-4">
          <Link
            href={article.cta.href}
            variant="cta-primary"
          >
            {labels.ctaLabel}
          </Link>
          <Link
            href={t("paths:contact")}
            variant="cta-link"
          >
            {labels.ctaSecondaryLabel}
          </Link>
        </div>
      </SmallBlock>
    </LedgerCard>
  );

  const readingTimeValue = article.readingTime.replace(
    /\s+czytania$/u,
    "",
  );
  const tldrCard = (
    <LedgerCard meta={labels.tldrTitle}>
      <dl className="
        grid w-full gap-4
        sm:grid-cols-2
      "
      >
        {
          article.tldr.items.map(item => (
            <div
              className="flex flex-col gap-1"
              key={item.label}
            >
              <dt className="font-mono text-[10px] tracking-wider text-ink-muted uppercase">
                {item.label}
              </dt>
              <dd className="text-sm font-semibold text-ink">
                {item.value}
              </dd>
            </div>
          ))
        }
      </dl>
      <div className="mt-5 border-t border-dashed border-border-strong pt-4">
        <UnorderedList
          items={article.tldr.takeaways}
          list="checkmark"
          variant="secondary"
        />
      </div>
    </LedgerCard>
  );
  const tocCard = (
    <LedgerCard meta={labels.tocTitle}>
      <nav aria-label={labels.tocTitle}>
        <ol className="flex flex-col gap-2">
          {
            headings.map(heading => (
              <li
                className={
                  heading.level === 3 ?
                    "pl-4" :
                    ""
                }
                key={heading.id}
              >
                <a
                  className="
                    text-sm text-ink-secondary
                    hover:text-brand hover:underline
                    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
                  "
                  href={`#${heading.id}`}
                >
                  {heading.text}
                </a>
              </li>
            ))
          }
        </ol>
      </nav>
    </LedgerCard>
  );
  const backLink = (
    <Link
      href={t("paths:guides")}
      variant="cta-link"
    >
      <span aria-hidden="true">← </span>
      {labels.backLabel}
    </Link>
  );

  return (
    <Content>
      <Section density="hero" divider>
        <div className="flex max-w-4xl flex-col gap-3">
          <MonoLabel>
            {article.category}
            {" // "}
            {labels.updatedLabel}
            {" "}
            {formatDate(article.date)}
          </MonoLabel>
          <H1>{article.title}</H1>
          <PrimaryParagraph className="text-ink-secondary">
            {article.lead}
          </PrimaryParagraph>
          <p className="font-mono text-xs text-ink-muted">
            {`${labels.readingTimeLabel}: ${readingTimeValue}`}
          </p>
        </div>
      </Section>

      <Section density="compact">
        <div className="
          flex w-full flex-col gap-6
          lg:hidden
        "
        >
          {tldrCard}
          {tocCard}
        </div>

        <div className="
          grid w-full gap-8
          lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] lg:items-start
        "
        >
          <div className="flex min-w-0 flex-col gap-8">
            <div className="
              hidden
              lg:block
            "
            >
              {tldrCard}
            </div>

            <div className="flex flex-col gap-6">
              <MarkdownArticle markdown={firstPart} />
              {cta}
              {
                secondPart && (
                  <MarkdownArticle markdown={secondPart} />
                )
              }
            </div>

            <GuideAuthorCard
              author={author}
              githubHref={t("paths:github")}
              linkedinHref={t("paths:linkedin")}
              title={labels.authorTitle}
            />

            <div
              className="scroll-mt-24"
              id="faq"
            >
              <H2>{labels.faqTitle}</H2>
              <Accordion>
                {
                  article.faq.map((item, index) => (
                    <AccordionItem
                      className="border-b border-border"
                      key={item.question}
                      value={`guide-faq-${index}`}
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

            <div className="lg:hidden">
              {backLink}
            </div>
          </div>

          <aside className="
            hidden w-full flex-col gap-4
            lg:sticky lg:top-24 lg:flex
          "
          >
            {tocCard}

            <LedgerCard meta={labels.ctaEyebrow}>
              <SmallBlock>
                <H3 className="text-base">{article.cta.title}</H3>
                <SecondaryParagraph>{labels.ctaDescription}</SecondaryParagraph>
                <Link
                  className="mt-1 w-full"
                  href={article.cta.href}
                  size="sm"
                  variant="cta-primary"
                >
                  {labels.ctaLabel}
                </Link>
              </SmallBlock>
            </LedgerCard>

            {backLink}
          </aside>
        </div>
      </Section>
    </Content>
  );
};

export { Page };
