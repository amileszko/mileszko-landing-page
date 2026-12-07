import {
  Content,
  H1,
  H2,
  H3,
  LedgerCard,
  MediumBlock,
  MonoLabel,
  PrimaryParagraph,
  SecondaryParagraph,
  Section,
} from "@components";
import { type JSX } from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

interface ErrorContent {
  code: string
  eyebrow: string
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
          <div className="flex max-w-3xl flex-col gap-4">
            <MonoLabel>{content.eyebrow}</MonoLabel>
            <p className="
              font-mono text-xs font-semibold tracking-[0.08em] text-brand
              uppercase
            "
            >
              {content.code}
            </p>
            <H1>{content.title}</H1>
            <PrimaryParagraph className="text-ink-secondary">
              {content.info}
            </PrimaryParagraph>
          </div>

          <MediumBlock>
            <div className="flex max-w-3xl flex-col gap-2">
              <MonoLabel>{recovery.eyebrow}</MonoLabel>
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
                recovery.items.map((item, index) => (
                  <LedgerCard
                    asChild
                    className="h-full"
                    key={item.target}
                  >
                    <a
                      className="
                        group flex h-full flex-col gap-3
                        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
                      "
                      href={recoveryHrefs[item.target]}
                    >
                      <span className="font-mono text-xs text-brand">
                        {
                          `${String(index + 1)
                            .padStart(
                              2,
                              "0",
                            )} //`
                        }
                      </span>
                      <H3 className="text-base">{item.title}</H3>
                      <SecondaryParagraph>
                        {item.description}
                      </SecondaryParagraph>
                      <span className="
                        mt-auto font-mono text-xs font-semibold text-brand
                        group-hover:underline
                      "
                      >
                        {recovery.linkLabel}
                        <span aria-hidden="true"> →</span>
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
