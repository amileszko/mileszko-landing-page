import { Heading, Hr, Link, Text } from "@react-email/components";
import { useTranslation } from "react-i18next";

import { EmailLayout, Spacer } from "../components/EmailLayout";
import { EmailLegalFooter } from "../components/EmailLegalFooter";

const linkClassName =
  "email-link inline cursor-pointer text-brand-500 underline";

const ContactMessageNotificationEmail = () => {
  const { t } = useTranslation();

  return (
    <EmailLayout
      footer={
        (
          <>
            <Text className="email-footer-text m-0 text-sm text-footer-text">
              {t("notification.footerMessage")}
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
      preview={t("notification.preview")}
      title={t("notification.subject")}
    >
      <Text className="email-accent m-0 font-mono text-xs uppercase tracking-[0.16em] text-brand-500">
        {t("notification.kicker")}
      </Text>
      <Spacer className="h-6" />
      <Heading
        as="h1"
        className="email-heading m-0 font-heading text-h1 font-semibold text-ink"
      >
        {t("notification.heading")}
      </Heading>
      <Spacer className="h-6" />
      <Text className="email-muted m-0 text-base text-muted">
        {t("notification.body")}
      </Text>
      <Spacer className="h-6" />
      <Text className="email-text m-0 text-base text-ink">
        <Link
          className={linkClassName}
          href={t("paths.adminInbox")}
          rel="noopener noreferrer"
          target="_blank"
        >
          {t("notification.link")}
        </Link>
      </Text>
    </EmailLayout>
  );
};

export { ContactMessageNotificationEmail };
