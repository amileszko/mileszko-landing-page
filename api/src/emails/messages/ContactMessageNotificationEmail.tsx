import { Heading, Hr, Link, Text } from "@react-email/components";
import { useTranslation } from "react-i18next";

import { EmailLayout, Spacer } from "../components/EmailLayout";
import { EmailLegalFooter } from "../components/EmailLegalFooter";

const linkClassName =
  "inline cursor-pointer text-brand-500 no-underline duration-200 ease-in-out hover:text-brand-600 hover:underline";

const ContactMessageNotificationEmail = () => {
  const { t } = useTranslation();

  return (
    <EmailLayout
      footer={
        (
          <>
            <Text className="m-0 text-sm text-neutral-50">
              {t("notification.footerMessage")}
            </Text>
            <Spacer className="h-6" />
            <Hr
              className="m-0 h-px border-0 bg-neutral-800"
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
      <Text className="m-0 text-xs uppercase tracking-wide text-neutral-800">
        {t("notification.kicker")}
      </Text>
      <Spacer className="h-8" />
      <Heading
        as="h1"
        className="m-0 font-heading text-h2 font-semibold text-neutral-800"
      >
        {t("notification.heading")}
      </Heading>
      <Spacer className="h-6" />
      <Text className="m-0 text-base text-neutral-800">
        {t("notification.body")}
      </Text>
      <Spacer className="h-6" />
      <Text className="m-0 text-base text-neutral-800">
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
