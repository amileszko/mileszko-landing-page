import { useStructuredData } from "@components/hooks";
import { useArticleId } from "@components/hooks/useArticleId";
import { useTranslation } from "react-i18next";
import { type Graph } from "schema-dts";
import { usePageContext } from "vike-react/usePageContext";

import { businessProfile } from "../../constants/businessProfile";
import { buildGuideSchema } from "../../seo/schema";

const Head = () => {
  const {
    locale,
    urlOriginal,
  } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const articleId = useArticleId();
  const {
    business,
    entities,
    owner,
  } = useStructuredData();

  const hostName = import.meta.env.VITE_HOST_NAME;
  const pageUrl = `${hostName}${urlOriginal}`;
  const publishedAt = new Date(t(`articles:articles.${articleId}.article.date`))
    .toISOString();

  const blogPost = buildGuideSchema({
    authorId: owner["@id"],
    dateModified: publishedAt,
    datePublished: publishedAt,
    description: t(`articles:articles.${articleId}.article.description`),
    headline: t(`articles:articles.${articleId}.article.title`),
    image: `${hostName}${businessProfile.defaultOgImagePath}`,
    inLanguage: locale,
    publisherId: business["@id"],
    type: "BlogPosting",
    url: pageUrl,
  });

  const graph: Graph = {
    "@context": "https://schema.org",
    "@graph": [
      ...entities,
      blogPost,
    ],
  };

  return (
    <script type="application/ld+json">
      {JSON.stringify(graph)}
    </script>
  );
};

export default Head;
