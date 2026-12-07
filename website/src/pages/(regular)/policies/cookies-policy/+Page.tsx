import { type JSX } from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import { type PolicyContent, PolicyPage } from "../PolicyPage";

const Page = (): JSX.Element => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    "cookiesPolicy",
    { lng: locale },
  );
  const content = t(
    "sections.policy",
    { returnObjects: true },
  ) as PolicyContent;

  return (
    <PolicyPage
      content={content}
      namespace="cookiesPolicy"
    />
  );
};

export { Page };
