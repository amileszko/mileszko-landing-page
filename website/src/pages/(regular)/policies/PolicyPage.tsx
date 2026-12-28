import {
  Badge,
  Content,
  H1,
  LargeBlock,
  MediumBlock,
  OrderedList,
  Section,
  Table,
  TextLink,
} from "@components";
import { useCookiesPreferences } from "@components/Cookies";
import { type JSX } from "react";
import { Trans, useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

interface PolicyContent {
  badge: string
  description: string
  effectiveNotice: string
  table?: PolicyTableContent
  title: string
}

type PolicyNamespace = "cookiesPolicy" | "privacyPolicy";

interface PolicyPageProps {
  content: PolicyContent
  namespace: PolicyNamespace
}

interface PolicyTableContent {
  caption: string
  compactColumns?: number[]
  headers: string[]
  rows: string[][]
  scrollHint: string
}

const PolicyPage = ({
  content,
  namespace,
}: PolicyPageProps): JSX.Element => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const { openCookiesDialog } = useCookiesPreferences();

  return (
    <Content>
      <Section size="prose">
        <LargeBlock>
          <Badge>{content.badge}</Badge>

          <MediumBlock className="w-full min-w-0 break-words">
            <div className="flex flex-col gap-2">
              <H1>{content.title}</H1>
              <p className="
                font-mono text-xs font-medium tracking-wider text-ink-muted
                uppercase
              "
              >
                {content.effectiveNotice}
              </p>
            </div>

            <Trans
              components={
                {
                  appleSafariLink: (
                    <TextLink
                      href={t("paths:appleSafari")}
                      rel="noopener noreferrer"
                      target="_blank"
                    />
                  ),
                  awsLink: (
                    <TextLink
                      href={t("paths:aws")}
                      rel="noopener noreferrer"
                      target="_blank"
                    />
                  ),
                  calPrivacyLink: (
                    <TextLink
                      href={t("paths:calPrivacy")}
                      rel="noopener noreferrer"
                      target="_blank"
                    />
                  ),
                  contactLink: <TextLink href={t("paths:contact")} />,
                  cookiesLink: <TextLink onClick={openCookiesDialog} />,
                  cookiesPolicyLink: (
                    <TextLink href={t("paths:cookiesPolicy")} />
                  ),
                  em: <em />,
                  emailLink: <TextLink href={`mailto:${t("paths:email")}`} />,
                  googleAnalyticsLink: (
                    <TextLink
                      href={t("paths:googleAnalytics")}
                      rel="noopener noreferrer"
                      target="_blank"
                    />
                  ),
                  googleAnalyticsOptOutLink: (
                    <TextLink
                      href={t("paths:googleAnalyticsOptOut")}
                      rel="noopener noreferrer"
                      target="_blank"
                    />
                  ),
                  googleAnalyticsPolicyLink: (
                    <TextLink
                      href={t("paths:googleAnalyticsPolicy")}
                      rel="noopener noreferrer"
                      target="_blank"
                    />
                  ),
                  googleChromeLink: (
                    <TextLink
                      href={t("paths:googleChrome")}
                      rel="noopener noreferrer"
                      target="_blank"
                    />
                  ),
                  listItem: <li />,
                  microsoftEdgeLink: (
                    <TextLink
                      href={t("paths:microsoftEdge")}
                      rel="noopener noreferrer"
                      target="_blank"
                    />
                  ),
                  mozillaFirefoxLink: (
                    <TextLink
                      href={t("paths:mozillaFirefox")}
                      rel="noopener noreferrer"
                      target="_blank"
                    />
                  ),
                  primaryOrderedList: (
                    <OrderedList className="w-full min-w-0 gap-8 text-base text-ink-secondary" />
                  ),
                  privacyPolicyLink: (
                    <TextLink href={t("paths:privacyPolicy")} />
                  ),
                  secondaryOrderedList: (
                    <OrderedList className="
                      w-full min-w-0 gap-2 pt-2 pl-4
                      md:pl-6
                    "
                    />
                  ),
                  table: (
                    content.table ?
                      (
                        <Table
                          alwaysShowScrollHint
                          caption={content.table.caption}
                          compactColumns={content.table.compactColumns}
                          headers={content.table.headers}
                          rows={content.table.rows}
                          scrollHint={content.table.scrollHint}
                        />
                      ) :
                      <></>
                  ),
                  unorderedList: (
                    <ul className="
                      flex w-full min-w-0 list-inside list-disc
                      flex-col gap-2 pl-4 text-ink-secondary
                      md:pl-6
                    "
                    />
                  ),
                  uodoLink: (
                    <TextLink
                      href="https://uodo.gov.pl"
                      rel="noopener noreferrer"
                      target="_blank"
                    />
                  ),
                  websiteLink: (
                    <TextLink
                      href="https://mileszko.pl"
                      rel="noopener noreferrer"
                      target="_blank"
                    />
                  ),
                }
              }
              i18nKey={`${namespace}:sections.policy.description`}
              t={t}
            />
          </MediumBlock>
        </LargeBlock>
      </Section>
    </Content>
  );
};

export { type PolicyContent, PolicyPage };
