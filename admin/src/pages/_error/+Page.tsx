import { type JSX } from "react";
import { useTranslation } from "react-i18next";

const Page = (): JSX.Element => {
  const { t } = useTranslation();

  return (
    <main>
      <p>{t("common:notFound")}</p>
    </main>
  );
};

export { Page };
