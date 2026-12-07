import { useStructuredData } from "@components/hooks";
import { useGuideId } from "@components/hooks/useGuideId";
import { useTranslation } from "react-i18next";
import { type Graph } from "schema-dts";
import { usePageContext } from "vike-react/usePageContext";

import { businessProfile } from "../../constants/businessProfile";
import {
  buildFaqSchema,
  buildGuideSchema,
  type FaqItem,
} from "../../seo/schema";

interface GuideArticleContent {
  date: string
  description: string
  faq: FaqItem[]
  title: string
}

const Head = () => {
  const {
    locale,
    urlOriginal,
  } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const guideId = useGuideId();
  const {
    business,
    entities,
    owner,
  } = useStructuredData();

  const hostName = import.meta.env.VITE_HOST_NAME;
  const pageUrl = `${hostName}${urlOriginal}`;
  const article = t(
    `guideArticles:guideArticles.${guideId}.article`,
    { returnObjects: true },
  ) as GuideArticleContent;
  const publishedAt = new Date(`${article.date}T00:00:00.000Z`)
    .toISOString();
  const guide = buildGuideSchema({
    authorId: owner["@id"],
    dateModified: publishedAt,
    datePublished: publishedAt,
    description: article.description,
    headline: article.title,
    image: `${hostName}${businessProfile.defaultOgImagePath}`,
    inLanguage: locale,
    publisherId: business["@id"],
    type: "TechArticle",
    url: pageUrl,
  });
  const graph: Graph = {
    "@context": "https://schema.org",
    "@graph": [
      ...entities,
      guide,
      buildFaqSchema(article.faq),
    ],
  };

  return (
    <script type="application/ld+json">
      {JSON.stringify(graph)}
    </script>
  );
};

export default Head;
