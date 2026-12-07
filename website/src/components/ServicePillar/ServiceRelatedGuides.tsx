import { useTranslation } from "react-i18next";

import {
  type ServiceGuideLink,
  ServiceRelatedGuidesStrip,
} from "./ServiceRelatedGuidesStrip";

interface ServiceRelatedGuidesContent {
  items: {
    articleId: string
    description: string
    title: string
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
    description: item.description,
    href: t(`paths:articles.${item.articleId}`),
    linkLabel: content.linkLabel,
    title: item.title,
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
