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
    <SmallBlock className="
      flex-row flex-wrap items-center gap-x-2.5 gap-y-1.5
      font-mono text-xs text-ink-muted
    "
    >
      <Badge className="shrink-0 font-body text-xs whitespace-nowrap">
        {category}
      </Badge>
      <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5">
        <span className="whitespace-nowrap">{readingTime}</span>
        <span
          aria-hidden="true"
          className="text-border-strong"
        >
          •
        </span>
        <span className="whitespace-nowrap">
          {
            format(
              date,
              "d MMMM yyyy",
              { locale: locales[locale] ?? enUS },
            )
          }
        </span>
      </span>
    </SmallBlock>
  );
};

export { ArticleHeader };
