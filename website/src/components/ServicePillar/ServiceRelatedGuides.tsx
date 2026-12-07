import { useTranslation } from "react-i18next";

import {
  type ServiceGuideLink,
  ServiceRelatedGuidesStrip,
} from "./ServiceRelatedGuidesStrip";

interface ServiceRelatedGuidesContent {
  items: {
    articleId: string
  }[]
  lead: string
  linkLabel: string
  title: string
}

interface ServiceRelatedGuidesProps {
  content: ServiceRelatedGuidesContent
}

const ServiceRelatedGuides = ({
  content,
}: ServiceRelatedGuidesProps) => {
  const { t } = useTranslation();
  const items: ServiceGuideLink[] = content.items.map(item => ({
    description: t(
      `guideArticles:guideArticles.${item.articleId}.article.description`,
    ),
    href: t(`paths:guideArticles.${item.articleId}`),
    linkLabel: content.linkLabel,
    title: t(
      `guideArticles:guideArticles.${item.articleId}.article.title`,
    ),
  }));

  return (
    <ServiceRelatedGuidesStrip
      items={items}
      lead={content.lead}
      title={content.title}
    />
  );
};

export {
  ServiceRelatedGuides,
  type ServiceRelatedGuidesContent,
  type ServiceRelatedGuidesProps,
};
