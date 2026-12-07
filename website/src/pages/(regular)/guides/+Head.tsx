import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import { buildGuidesHubSchema } from "../../../seo/guides";

interface FaqItem {
  answer: string
  question: string
}

interface GuideMetadata {
  article: {
    description: string
    title: string
  }
  description: string
  title: string
}

const Head = () => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const metadata = t(
    "guideArticles:guideArticles",
    { returnObjects: true },
  ) as Record<string, GuideMetadata>;
  const guidePaths = t(
    "paths:guideArticles",
    { returnObjects: true },
  ) as Record<string, string>;
  const faqItems = t(
    "guides:sections.faq.items",
    { returnObjects: true },
  ) as FaqItem[];
  const graph = buildGuidesHubSchema({
    baseUrl: import.meta.env.VITE_HOST_NAME,
    description: t("guides:description"),
    faqItems,
    guides: Object.entries(guidePaths)
      .map(([
        guideId,
        path,
      ]) => ({
        description: metadata[guideId].article.description,
        path,
        title: metadata[guideId].article.title,
      })),
    path: t("paths:guides"),
    title: t("guides:title"),
  });

  return (
    <script type="application/ld+json">
      {JSON.stringify(graph)}
    </script>
  );
};

export default Head;
