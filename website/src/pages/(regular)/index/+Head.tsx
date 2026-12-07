import { useTranslation } from "react-i18next";
import { type Graph } from "schema-dts";
import { usePageContext } from "vike-react/usePageContext";

import { buildFaqSchema } from "../../../seo/schema";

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
    "home:sections.faq.items",
    { returnObjects: true },
  ) as FaqItemContent[];

  const graph: Graph = {
    "@context": "https://schema.org",
    "@graph": [buildFaqSchema(faqItems)],
  };

  return (
    <script type="application/ld+json">
      {JSON.stringify(graph)}
    </script>
  );
};

export default Head;
