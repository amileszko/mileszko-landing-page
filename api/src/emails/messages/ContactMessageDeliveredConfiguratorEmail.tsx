import { Heading, Hr, Link, Text } from "@react-email/components";
import { useTranslation } from "react-i18next";

import { EmailLayout, Spacer } from "../components/EmailLayout";
import { EmailLegalFooter } from "../components/EmailLegalFooter";

interface ContactMessageDeliveredConfiguratorEmailProps {
  ledgerPlaceholder: string
}

const footerLinkClassName =
  "inline cursor-pointer text-brand-300 underline";

const ContactMessageDeliveredConfiguratorEmail = ({
  ledgerPlaceholder,
}: ContactMessageDeliveredConfiguratorEmailProps) => {
  const { t } = useTranslation();

  return (
    <EmailLayout
      footer={
        (
          <>
            <Text className="m-0 text-sm text-footer-text">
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
            </Text>
            <Spacer className="h-6" />
            <Text className="m-0 text-footer-text">
              {t("deliveredConfigurator.signOff")}
              <br />
              {t("deliveredConfigurator.signature")}
            </Text>
            <Spacer className="h-6" />
            <Hr
              className="m-0 h-px border-0 bg-footer-line"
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
        className="m-0 font-heading text-h1 font-semibold text-ink"
      >
        {t("deliveredConfigurator.heading")}
      </Heading>
      <Spacer className="h-6" />
      <Text className="m-0 text-base text-muted">
        {t("deliveredConfigurator.intro")}
      </Text>
      <Spacer className="h-8" />
      <div className="text-base text-ink">
        {ledgerPlaceholder}
      </div>
      <Spacer className="h-6" />
      <Text className="m-0 text-sm text-muted">
        {t("deliveredConfigurator.setupNote")}
      </Text>
    </EmailLayout>
  );
};

export { ContactMessageDeliveredConfiguratorEmail };
