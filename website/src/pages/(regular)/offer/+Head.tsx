import { useTranslation } from "react-i18next";
import { type Graph } from "schema-dts";
import { usePageContext } from "vike-react/usePageContext";

import {
  getServicePublicPath,
  servicesCatalog,
} from "../../../constants/servicesCatalog";
import { buildFaqSchema, buildOfferCatalogSchema } from "../../../seo/schema";
import { buildSiteUrl } from "../../../seo/url";

interface FaqItemContent {
  answer: string
  question: string
}

const Head = () => {
  const {
    locale,
  } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );

  const baseUrl = import.meta.env.VITE_HOST_NAME;
  const offerPath = t("paths:offer");
  const faqItems = t(
    "offer:sections.faq.items",
    { returnObjects: true },
  ) as FaqItemContent[];

  const offerCatalog = buildOfferCatalogSchema(
    t("offer:sections.packages.catalogName"),
    servicesCatalog.map(service => ({
      description: service.description,
      name: service.name,
      price: service.priceFrom,
      url: buildSiteUrl(
        baseUrl,
        getServicePublicPath(service),
      ),
    })),
    buildSiteUrl(baseUrl, offerPath),
  );

  const graph: Graph = {
    "@context": "https://schema.org",
    "@graph": [
      offerCatalog,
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
