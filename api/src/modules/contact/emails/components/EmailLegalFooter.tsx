import { Link, Text } from "@react-email/components";
import { useTranslation } from "react-i18next";

import { guardEmailText } from "../autoLinkGuard";

const linkClassName =
  "email-link inline cursor-pointer text-brand-300 underline";

const EmailLegalFooter = () => {
  const { t } = useTranslation();

  return (
    <Text className="email-footer-text m-0 text-xs text-footer-text">
      <span className="no-autolink">
        {guardEmailText(t("legal.company"))}
      </span>
      {" "}
      {t("legal.privacyPolicyPrefix")}
      {" "}
      <Link
        className={`${linkClassName} text-xs`}
        href={t("paths.privacyPolicy")}
        rel="noopener noreferrer"
        target="_blank"
      >
        {t("legal.privacyPolicyLinkLabel")}
      </Link>
      .
    </Text>
  );
};

export { EmailLegalFooter };
