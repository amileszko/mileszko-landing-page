import { useTranslation } from "react-i18next";

import {
  type ServiceGuideLink,
  ServiceRelatedGuidesStrip,
} from "./ServiceRelatedGuidesStrip";

interface ServiceRelatedGuidesContent {
  allLabel?: string
  eyebrow?: string
  items: {
    articleId: string
  }[]
  lead: string
  linkLabel: string
  title: string
}

interface ServiceRelatedGuidesProps {
  content: ServiceRelatedGuidesContent
  surface?: "alt" | "default"
}

const ServiceRelatedGuides = ({
  content,
  surface,
}: ServiceRelatedGuidesProps) => {
  const { t } = useTranslation();
  const items: ServiceGuideLink[] = content.items.map(item => ({
    category: t(
      `guideArticles:guideArticles.${item.articleId}.article.category`,
    ),
    description: t(
      `guideArticles:guideArticles.${item.articleId}.article.description`,
    ),
    href: t(`paths:guideArticles.${item.articleId}`),
    linkLabel: content.linkLabel,
    readingTime: t(
      `guideArticles:guideArticles.${item.articleId}.article.readingTime`,
    ),
    title: t(
      `guideArticles:guideArticles.${item.articleId}.article.title`,
    ),
  }));

  return (
    <ServiceRelatedGuidesStrip
      allHref={t("paths:guides")}
      allLabel={content.allLabel ?? t("common:guides.allLabel")}
      eyebrow={content.eyebrow}
      items={items}
      lead={content.lead}
      surface={surface}
      title={content.title}
    />
  );
};

export {
  ServiceRelatedGuides,
  type ServiceRelatedGuidesContent,
  type ServiceRelatedGuidesProps,
};
