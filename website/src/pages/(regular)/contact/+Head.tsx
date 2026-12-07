import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import { buildContactSchema } from "../../../seo/contact";

interface FaqItemContent {
  answer: string
  question: string
}

const Head = () => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const faqItems = t(
    "contact:sections.faq.items",
    { returnObjects: true },
  ) as FaqItemContent[];
  const graph = buildContactSchema({
    baseUrl: import.meta.env.VITE_HOST_NAME,
    description: t("contact:description"),
    faqItems,
    inLanguage: locale,
    path: t("paths:contact"),
    title: t("contact:title"),
  });

  return (
    <script type="application/ld+json">
      {JSON.stringify(graph)}
    </script>
  );
};

export default Head;
