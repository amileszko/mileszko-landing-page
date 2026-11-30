import { Link, Text } from "@react-email/components";
import { useTranslation } from "react-i18next";

const linkClassName =
  "inline cursor-pointer text-brand-500 no-underline duration-200 ease-in-out hover:text-brand-600 hover:underline";

const EmailLegalFooter = () => {
  const { t } = useTranslation();

  return (
    <Text className="m-0 text-xs text-neutral-400">
      {t("legal.company")}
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
    </Text>
  );
};

export { EmailLegalFooter };
