import { Badge } from "@mileszko-landing-page/ui";
import { format, type Locale } from "date-fns";
import { enUS, pl } from "date-fns/locale";
import { usePageContext } from "vike-react/usePageContext";

import { SmallBlock } from "./Block";

const locales: Record<string, Locale> = { pl: pl };

interface ArticleHeaderProps extends React.ComponentProps<typeof SmallBlock> {
  category: string
  date: string
  readingTime: string
}

const ArticleHeader = ({
  category,
  date,
  readingTime,
}: ArticleHeaderProps) => {
  const { locale } = usePageContext();

  return (
    <SmallBlock className="flex-row items-center font-mono text-xs text-ink-muted">
      <Badge className="font-body text-xs">{category}</Badge>
      <span>{readingTime}</span>
      <span className="text-border-strong">•</span>
      <span>
        {
          format(
            date,
            "d MMMM yyyy",
            { locale: locales[locale] ?? enUS },
          )
        }
      </span>
    </SmallBlock>
  );
};

export { ArticleHeader };
