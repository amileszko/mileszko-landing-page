import { Slot } from "@mileszko-landing-page/ui";
import { cn } from "@mileszko-landing-page/ui/classNames";

import { ActionLabel } from "./ActionLabel";
import { ArticleHeader } from "./ArticleHeader";
import { MediumBlock, SmallBlock } from "./Block";
import { H4 } from "./Header";
import { Link } from "./Link";
import { SecondaryParagraph } from "./Paragraph";

interface LedgerCardProps extends React.ComponentProps<"div"> {
  asChild?: boolean
  footer?: React.ReactNode
  highlight?: boolean
  interactive?: boolean
  meta?: string
}

const LedgerCard = ({
  asChild,
  children,
  className,
  footer,
  highlight = false,
  interactive = false,
  meta,
  ...props
}: LedgerCardProps) => {
  if (asChild) {
    return (
      <Slot
        className={
          cn(
            `
              flex w-full flex-col overflow-hidden rounded-sm
              border bg-surface p-5 text-ink transition-colors
              duration-200 ease-in-out
              md:p-6
            `,
            highlight ?
              "border-brand shadow-md" :
              (interactive ?
                `
                  border-border transition-[border-color,box-shadow] duration-150
                  hover:border-brand/60 hover:shadow-xs
                ` :
                "border-border"),
            className,
          )
        }
        {...props}
      >
        {children}
      </Slot>
    );
  }

  const hasChrome = meta !== undefined || footer !== undefined;

  return (
    <div
      className={
        cn(
          `
            flex w-full flex-col overflow-hidden rounded-sm
            border bg-surface text-ink transition-colors duration-200
            ease-in-out
          `,
          highlight ?
            "border-brand shadow-md" :
            (interactive ?
              `
                border-border transition-[border-color,box-shadow] duration-150
                hover:border-brand/60 hover:shadow-xs
              ` :
              "border-border"),
          hasChrome ?
            "p-0" :
            `
              p-5
              md:p-6
            `,
          className,
        )
      }
      {...props}
    >
      {
        meta && (
          <div className={
            cn(
              `
                border-b px-5 py-2.5 font-mono text-xs
                tracking-wider uppercase
                md:px-5
              `,
              highlight ?
                "border-border bg-brand-soft font-semibold text-brand" :
                "border-border bg-surface-muted text-ink-muted",
            )
          }
          >
            {meta}
          </div>
        )
      }
      <div className={
        cn(
          "flex flex-1 flex-col",
          hasChrome && `
            p-4
            md:p-6
          `,
        )
      }
      >
        {children}
      </div>
      {
        footer && (
          <div className={
            `
              border-t-[1.5px] border-dashed border-border-strong bg-surface-muted/40 px-5
              py-3.5 font-mono text-sm font-semibold text-ink
              md:px-5
            `
          }
          >
            {footer}
          </div>
        )
      }
    </div>
  );
};

const Card = LedgerCard;
interface CockpitPanelProps extends React.ComponentProps<"div"> {
  asChild?: boolean
  tab?: string
}

const CockpitPanel = ({
  asChild,
  children,
  className,
  tab,
  ...props
}: CockpitPanelProps) => {
  if (asChild) {
    return (
      <Slot
        className={
          cn(
            `
              relative flex w-full flex-col overflow-hidden
              rounded-sm border border-cockpit-border bg-cockpit dot-matrix
              text-cockpit-ink
            `,
            className,
          )
        }
        {...props}
      >
        {children}
      </Slot>
    );
  }

  return (
    <div
      className={
        cn(
          "flex w-full flex-col",
          className,
        )
      }
      {...props}
    >
      {
        tab && (
          <div className={
            `
              w-fit rounded-t-sm bg-brand px-3 py-1.5
              font-mono text-xs font-semibold tracking-[0.04em] text-surface
              uppercase
            `
          }
          >
            {tab}
          </div>
        )
      }
      <div
        className={
          cn(
            `
              relative flex w-full flex-1 flex-col
              overflow-hidden border border-cockpit-border bg-cockpit dot-matrix
              text-cockpit-ink
            `,
            tab ?
              "rounded-tr-sm rounded-b-sm" :
              "rounded-sm",
          )
        }
      >
        <div className="flex w-full flex-1 flex-col p-6">
          {children}
        </div>
      </div>
    </div>
  );
};
interface BlogCardProps extends React.ComponentProps<typeof Card> {
  category: string
  date: string
  description: string
  link: string
  linkLabel: string
  readingTime: string
  title: string
}

const BlogCard = ({
  category,
  className,
  date,
  description,
  link,
  linkLabel,
  readingTime,
  title,
  ...props
}: BlogCardProps) => {
  return (
    <Card
      className={cn("group", className)}
      {...props}
      asChild
      interactive
    >
      <article>
        <MediumBlock>
          <ArticleHeader
            category={category}
            date={date}
            readingTime={readingTime}
          />
          <SmallBlock>
            <H4>{title}</H4>
            <SecondaryParagraph>{description}</SecondaryParagraph>
          </SmallBlock>
          <Link href={link} variant="cta-link">
            <ActionLabel>{linkLabel}</ActionLabel>
          </Link>
        </MediumBlock>
      </article>
    </Card>
  );
};

export {
  BlogCard,
  Card,
  CockpitPanel,
  LedgerCard,
};
