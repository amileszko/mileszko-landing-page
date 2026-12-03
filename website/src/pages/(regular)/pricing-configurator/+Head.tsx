import { useTranslation } from "react-i18next";
import { type Graph } from "schema-dts";
import { usePageContext } from "vike-react/usePageContext";

import { buildFaqSchema, buildWebApplicationSchema } from "../../../seo/schema";
import { buildSiteUrl } from "../../../seo/url";

interface FaqItemContent {
  answer: string
  question: string
}

const Head = () => {
  const { locale, urlOriginal } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );

  const baseUrl = import.meta.env.VITE_HOST_NAME;
  const path = urlOriginal.split(/[?#]/)[0] ||
    t("paths:pricingConfigurator");
  const pageUrl = buildSiteUrl(
    baseUrl,
    path,
  );
  const faqItems = t(
    "configurator:faq.items",
    { returnObjects: true },
  ) as FaqItemContent[];

  const graph: Graph = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebApplicationSchema({
        description: t("configurator:description"),
        inLanguage: locale,
        name: t("configurator:title"),
        url: pageUrl,
      }),
      buildFaqSchema(faqItems),
    ],
  };

  return (
    <script type="application/ld+json">
      {JSON.stringify(graph)}
    </script>
  );
};

export default Head;
