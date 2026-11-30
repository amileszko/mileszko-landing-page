import { Heading, Hr, Link, Text } from "@react-email/components";
import { useTranslation } from "react-i18next";

import { EmailLayout, Spacer } from "../components/EmailLayout";
import { EmailLegalFooter } from "../components/EmailLegalFooter";

const linkClassName =
  "inline cursor-pointer text-brand-500 no-underline duration-200 ease-in-out hover:text-brand-600 hover:underline";

const ContactMessageDeliveredEmail = () => {
  const { t } = useTranslation();

  return (
    <EmailLayout
      footer={
        (
          <>
            <Text className="m-0 text-sm text-neutral-50">
              {t("delivered.footerHelpPrefix")}
              {" "}
              <Link
                className={`${linkClassName} text-sm`}
                href={t("paths.linkedin")}
                rel="noopener noreferrer"
                target="_blank"
              >
                {t("delivered.footerHelpLink")}
              </Link>
            </Text>
            <Spacer className="h-6" />
            <Text className="m-0 text-neutral-50">
              {t("delivered.signOff")}
              <br />
              {t("delivered.signature")}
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
      preview={t("delivered.preview")}
      title={t("delivered.subject")}
    >
      <Heading
        as="h1"
        className="m-0 font-heading text-h2 font-semibold text-neutral-800"
      >
        {t("delivered.heading")}
      </Heading>
      <Spacer className="h-6" />
      <Text className="m-0 text-base text-neutral-800">
        {t("delivered.intro")}
      </Text>
      <Spacer className="h-6" />
      <Heading
        as="h3"
        className="m-0 font-heading text-h3 font-medium text-neutral-800"
      >
        {t("delivered.nextStepsHeading")}
      </Heading>
      <Spacer className="h-2" />
      <table
        cellPadding="0"
        cellSpacing="0"
        className="text-base text-neutral-800"
        width="100%"
      >
        <tbody>
          <tr>
            <td className="pl-4 pr-2 align-top">
              <span className="text-brand-600">→</span>
            </td>
            <td className="align-top">
              <Text className="m-0">
                {t("delivered.ndaText")}
              </Text>
              <Spacer className="h-2" />
            </td>
          </tr>
          <tr>
            <td className="pl-4 pr-2 align-top">
              <span className="text-brand-600">→</span>
            </td>
            <td className="align-top">
              <Text className="m-0">
                {t("delivered.schedulePrefix")}
                {" "}
                <Link
                  className={`${linkClassName} text-base`}
                  href={t("paths.calendar")}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {t("delivered.scheduleLink")}
                </Link>
                {" "}
                {t("delivered.scheduleSuffix")}
              </Text>
              <Spacer className="h-2" />
            </td>
          </tr>
          <tr>
            <td className="pl-4 pr-2 align-top">
              <span className="text-brand-600">→</span>
            </td>
            <td className="align-top">
              <Text className="m-0">
                {t("delivered.attachmentsText")}
              </Text>
            </td>
          </tr>
        </tbody>
      </table>
    </EmailLayout>
  );
};

export { ContactMessageDeliveredEmail };
