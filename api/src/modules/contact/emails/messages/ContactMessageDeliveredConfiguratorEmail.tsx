import { Heading, Hr, Link, Text } from "@react-email/components";
import { useTranslation } from "react-i18next";

import { EmailLayout, Spacer } from "../components/EmailLayout";
import { EmailLegalFooter } from "../components/EmailLegalFooter";

interface ContactMessageDeliveredConfiguratorEmailProps {
  ledgerPlaceholder: string
}

const bodyLinkClassName =
  "email-link inline cursor-pointer text-brand-500 underline";
const footerLinkClassName =
  "email-link inline cursor-pointer text-brand-300 underline";

const ContactMessageDeliveredConfiguratorEmail = ({
  ledgerPlaceholder,
}: ContactMessageDeliveredConfiguratorEmailProps) => {
  const { t } = useTranslation();

  return (
    <EmailLayout
      footer={
        (
          <>
            <Text className="email-footer-text m-0 text-sm text-footer-text">
              {t("deliveredConfigurator.footerHelpPrefix")}
              {" "}
              <Link
                className={`${footerLinkClassName} text-sm`}
                href={t("paths.linkedin")}
                rel="noopener noreferrer"
                target="_blank"
              >
                {t("deliveredConfigurator.footerHelpLink")}
              </Link>
              .
            </Text>
            <Spacer className="h-6" />
            <Text className="email-footer-text m-0 text-footer-text">
              {t("deliveredConfigurator.signOff")}
              <br />
              {t("deliveredConfigurator.signature")}
            </Text>
            <Spacer className="h-6" />
            <Hr
              className="email-footer-hr m-0 h-px border-0 bg-footer-line"
              data-skip-in-text="true"
            />
            <Spacer className="h-6" />
            <EmailLegalFooter />
          </>
        )
      }
      preview={t("deliveredConfigurator.preview")}
      title={t("deliveredConfigurator.subject")}
    >
      <Heading
        as="h1"
        className="email-heading m-0 font-heading text-h1 font-semibold text-ink"
      >
        {t("deliveredConfigurator.heading")}
      </Heading>
      <Spacer className="h-6" />
      <Text className="email-muted m-0 text-base text-muted">
        {t("deliveredConfigurator.intro")}
      </Text>
      <Spacer className="h-8" />
      <div className="email-text text-base text-ink">
        {ledgerPlaceholder}
      </div>
      <Spacer className="h-6" />
      <Text className="email-muted m-0 text-sm text-muted">
        {t("deliveredConfigurator.setupNote")}
      </Text>
      <Spacer className="h-8" />
      <Heading
        as="h2"
        className="email-heading m-0 font-heading text-h3 font-semibold text-ink"
      >
        {t("deliveredConfigurator.nextStepsHeading")}
      </Heading>
      <Spacer className="h-4" />
      <table
        cellPadding="0"
        cellSpacing="0"
        className="email-text text-base text-ink"
        width="100%"
      >
        <tbody>
          <tr>
            <td className="email-accent pl-0 pr-3 align-top text-brand-500">
              →
            </td>
            <td className="align-top">
              <Text className="email-text m-0">
                {t("deliveredConfigurator.ndaText")}
              </Text>
              <Spacer className="h-3" />
            </td>
          </tr>
          <tr>
            <td className="email-accent pl-0 pr-3 align-top text-brand-500">
              →
            </td>
            <td className="align-top">
              <Text className="email-text m-0">
                {t("deliveredConfigurator.schedulePrefix")}
                {" "}
                <Link
                  className={bodyLinkClassName}
                  href={t("paths.calendar")}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {t("deliveredConfigurator.scheduleLink")}
                </Link>
                {" "}
                {t("deliveredConfigurator.scheduleSuffix")}
              </Text>
            </td>
          </tr>
        </tbody>
      </table>
    </EmailLayout>
  );
};

export { ContactMessageDeliveredConfiguratorEmail };
