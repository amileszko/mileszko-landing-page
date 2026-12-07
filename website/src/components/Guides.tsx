import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import { MediumBlock, SmallBlock } from "./Block";
import { Button } from "./Button/Button";
import { BlogCard } from "./Card";
import { Grid } from "./Grid";
import { H2 } from "./Header";

interface GuideCardContent {
  article: {
    category: string
    date: string
    description: string
    readingTime: string
    title: string
  }
}

interface GuidesProps {
  allLabel: string
  articlesTitle: string
  categories: string[]
  emptyLabel: string
  linkLabel: string
}

const Guides = ({
  allLabel,
  articlesTitle,
  categories,
  emptyLabel,
  linkLabel,
}: GuidesProps) => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const guides = useMemo(
    () => {
      const metadata = t(
        "guideArticles:guideArticles",
        { returnObjects: true },
      ) as Record<string, GuideCardContent>;
      const guidePaths = t(
        "paths:guideArticles",
        { returnObjects: true },
      ) as Record<string, string>;

      return Object.entries(guidePaths)
        .map(([
          guideId,
          path,
        ]) => ({
          ...metadata[guideId].article,
          href: path,
          id: guideId,
        }))
        .sort((a, b) => a.date === b.date ?
          0 :
          b.date.localeCompare(a.date));
    },
    [t],
  );

  const filteredGuides = selectedCategories.length === 0 ?
    guides :
    guides.filter(guide => selectedCategories.includes(guide.category));

  const toggleCategory = (category: string) => {
    setSelectedCategories((current) => {
      if (current.includes(category)) {
        return current.filter(item => item !== category);
      }

      return [
        ...current,
        category,
      ];
    });
  };

  return (
    <MediumBlock>
      <SmallBlock>
        <H2>{articlesTitle}</H2>
        <div className="flex flex-wrap gap-2">
          <Button
            aria-pressed={selectedCategories.length === 0}
            onClick={
              () => {
                setSelectedCategories([]);
              }
            }
            size="sm"
            variant={
              selectedCategories.length === 0 ?
                "cta-primary" :
                "cta-secondary"
            }
          >
            {allLabel}
          </Button>
          {
            categories.map(category => (
              <Button
                aria-pressed={selectedCategories.includes(category)}
                key={category}
                onClick={
                  () => {
                    toggleCategory(category);
                  }
                }
                size="sm"
                variant={
                  selectedCategories.includes(category) ?
                    "cta-primary" :
                    "cta-secondary"
                }
              >
                {category}
              </Button>
            ))
          }
        </div>
      </SmallBlock>

      {
        filteredGuides.length === 0 ?
          <p className="text-sm text-ink-secondary">{emptyLabel}</p> :
          (
            <Grid columns={2}>
              {
                filteredGuides.map(guide => (
                  <BlogCard
                    category={guide.category}
                    date={guide.date}
                    description={guide.description}
                    key={guide.id}
                    link={guide.href}
                    linkLabel={linkLabel}
                    readingTime={guide.readingTime}
                    title={guide.title}
                  />
                ))
              }
            </Grid>
          )
      }
    </MediumBlock>
  );
};

export { Guides };
