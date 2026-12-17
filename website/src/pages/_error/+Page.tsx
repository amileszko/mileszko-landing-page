import {
  ActionArrow,
  Content,
  H1,
  H2,
  H3,
  Kicker,
  LedgerCard,
  MediumBlock,
  PrimaryParagraph,
  SecondaryParagraph,
  Section,
} from "@components";
import { type JSX } from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

interface ErrorContent {
  code: string
  info: string
  title: string
}

interface RecoveryContent {
  eyebrow: string
  items: RecoveryItem[]
  lead: string
  linkLabel: string
  title: string
}

interface RecoveryItem {
  description: string
  eyebrow: string
  target: "configurator" | "guides" | "home" | "offer"
  title: string
}

const Page = (): JSX.Element => {
  const { is404, locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const content = (
    is404 ?
      t(
        "error:404",
        { returnObjects: true },
      ) :
      t(
        "error:500",
        { returnObjects: true },
      )
  ) as ErrorContent;
  const recovery = t(
    "error:recovery",
    { returnObjects: true },
  ) as RecoveryContent;
  const recoveryItems = Array.isArray(recovery.items) ?
    recovery.items :
    [];

  const recoveryHrefs: Record<RecoveryItem["target"], string> = {
    configurator: t("paths:pricingConfigurator"),
    guides: t("paths:guides"),
    home: t("paths:home"),
    offer: t("paths:offer"),
  };

  return (
    <Content>
      <Section density="hero">
        <div className="flex w-full flex-col gap-10">
          <div className="flex max-w-4xl flex-col gap-4">
            <Kicker>{content.code}</Kicker>
            <H1>{content.title}</H1>
            <PrimaryParagraph className="max-w-3xl text-ink-secondary">
              {content.info}
            </PrimaryParagraph>
          </div>

          <MediumBlock>
            <div className="flex max-w-3xl flex-col gap-2">
              <Kicker>{recovery.eyebrow}</Kicker>
              <H2>{recovery.title}</H2>
              <SecondaryParagraph>{recovery.lead}</SecondaryParagraph>
            </div>

            <div className="
              grid w-full gap-4
              sm:grid-cols-2
              lg:grid-cols-4
            "
            >
              {
                recoveryItems.map(item => (
                  <LedgerCard
                    asChild
                    className="h-full"
                    interactive
                    key={item.target}
                  >
                    <a
                      className="
                        group/btn group flex h-full flex-col
                        gap-3
                        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
                      "
                      href={recoveryHrefs[item.target]}
                    >
                      <span className="font-mono text-xs text-brand">
                        {item.eyebrow}
                      </span>
                      <H3 className="text-base">{item.title}</H3>
                      <SecondaryParagraph>
                        {item.description}
                      </SecondaryParagraph>
                      <span className="
                        mt-auto inline-flex items-center gap-2 font-mono
                        text-xs font-semibold text-brand
                      "
                      >
                        <span className="
                          underline-offset-4
                          group-hover:underline
                        "
                        >
                          {recovery.linkLabel}
                        </span>
                        <ActionArrow />
                      </span>
                    </a>
                  </LedgerCard>
                ))
              }
            </div>
          </MediumBlock>
        </div>
      </Section>
    </Content>
  );
};

export { Page };
