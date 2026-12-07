import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import {
  buildServicePillarSchema,
  type ServicePillarSchemaInput,
} from "../../../../seo/servicePillar";

const Head = () => {
  type FaqItem = ServicePillarSchemaInput["faqItems"][number];
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const faqItems = t(
    "serviceAdvisory:faq.items",
    { returnObjects: true },
  ) as FaqItem[];

  const graph = buildServicePillarSchema({
    baseUrl: import.meta.env.VITE_HOST_NAME,
    faqItems,
    homeLabel: t("navigation:logo.label"),
    includeBreadcrumb: false,
    offerLabel: t("navigation:offer"),
    offerPath: t("paths:offer"),
    serviceId: "advisory",
  });

  return (
    <script type="application/ld+json">
      {JSON.stringify(graph)}
    </script>
  );
};

export default Head;
