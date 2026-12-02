import { cn } from "@utils/classNameUtils";
import { type VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";

import { ArticleHeader } from "./ArticleHeader";
import { Badge } from "./Badge/Badge";
import { MediumBlock, SmallBlock } from "./Block";
import { CtaGroup, type CtaLink } from "./CtaGroup";
import { H4, MonoLabel } from "./Header";
import { Link } from "./Link";
import { UnorderedList } from "./List";
import { PrimaryParagraph, SecondaryParagraph } from "./Paragraph";
import { Slot } from "./Slot";
import { Strong } from "./Strong";

interface LedgerCardProps extends React.ComponentProps<"div"> {
  asChild?: boolean
  footer?: React.ReactNode
  highlight?: boolean
  meta?: string
}

const LedgerCard = ({
  asChild,
  children,
  className,
  footer,
  highlight = false,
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
              `
                border-border
                hover:border-border-strong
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
            `
              border-border
              hover:border-border-strong
            `,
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

const DossierTab = ({
  children,
  className,
  ...props
}: React.ComponentProps<"div">) => {
  return (
    <div
      className={
        cn(
          `
            inline-flex items-center gap-2 rounded-t-sm bg-brand
            px-3 py-1.5 font-mono text-xs font-semibold
            tracking-[0.04em] text-surface uppercase
          `,
          className,
        )
      }
      {...props}
    >
      {children}
    </div>
  );
};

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

interface MetricCardProps extends React.ComponentProps<"div"> {
  label: string
  value: string
}

const MetricCard = ({
  className,
  label,
  value,
  ...props
}: MetricCardProps) => {
  return (
    <LedgerCard
      className={className}
      {...props}
    >
      <div className="flex flex-col gap-2">
        <span className="font-mono text-h3 font-semibold tracking-tight text-brand">
          {value}
        </span>
        <MonoLabel>{label}</MonoLabel>
      </div>
    </LedgerCard>
  );
};

interface NumbersCardProps extends React.ComponentProps<typeof Card> {
  number: string
  subtitle: string
  title: string
}

const NumbersCard = ({
  className,
  number,
  subtitle,
  title,
  ...props
}: NumbersCardProps) => {
  return (
    <Card
      className={className}
      {...props}
    >
      <MediumBlock>
        <span className="font-mono text-h3 font-semibold text-brand">
          {number}
        </span>
        <SmallBlock>
          <H4>{title}</H4>
          <SecondaryParagraph>{subtitle}</SecondaryParagraph>
        </SmallBlock>
      </MediumBlock>
    </Card>
  );
};

interface ProjectCardProps extends React.ComponentProps<typeof Card> {
  category: string
  link: string
  linkLabel: string
  subtitle: string
  title: string
}

const ProjectCard = ({
  category,
  className,
  link,
  linkLabel,
  subtitle,
  title,
  ...props
}: ProjectCardProps) => {
  return (
    <Card
      className={className}
      {...props}
    >
      <MediumBlock className="h-full justify-between gap-6">
        <SmallBlock>
          <MonoLabel>{category}</MonoLabel>
          <H4>
            <Strong>{title}</Strong>
          </H4>
          <SecondaryParagraph>{subtitle}</SecondaryParagraph>
        </SmallBlock>
        <Link href={link} variant="cta-link">
          {linkLabel}
        </Link>
      </MediumBlock>
    </Card>
  );
};

interface PackageCardProps extends React.ComponentProps<typeof Card> {
  description: string
  link: string
  linkLabel: string
  price: string
  tag: string
  title: string
}

const PackageCard = ({
  className,
  description,
  link,
  linkLabel,
  price,
  tag,
  title,
  ...props
}: PackageCardProps) => {
  return (
    <Card
      className={className}
      footer={price}
      meta={tag}
      {...props}
    >
      <MediumBlock className="h-full justify-between gap-6">
        <SmallBlock>
          <H4>{title}</H4>
          <SecondaryParagraph>{description}</SecondaryParagraph>
        </SmallBlock>
        <Link href={link} variant="cta-link">
          {linkLabel}
        </Link>
      </MediumBlock>
    </Card>
  );
};

interface ExtendedPackageCardProps extends React.ComponentProps<typeof Card> {
  description: string
  duration: string
  forWhom: string
  icon: React.ReactNode
  includes: {
    items: string[]
    title: string
  }
  label: string
  outcomes: {
    items: string[]
    title: string
  }
  price: string
  title: string
}

const ExtendedPackageCard = ({
  className,
  description,
  duration,
  forWhom,
  icon,
  includes,
  label,
  outcomes,
  price,
  title,
  ...props
}: ExtendedPackageCardProps) => {
  return (
    <Card
      className={className}
      footer={price}
      meta={label}
      {...props}
    >
      <MediumBlock className="h-full gap-6">
        <MediumBlock>
          <SmallBlock className="flex-row items-center gap-3">
            <div className={
              `
                flex size-10 shrink-0 items-center justify-center
                rounded-sm border border-border bg-surface-muted
              `
            }
            >
              {icon}
            </div>
            <H4 className="flex flex-col">
              <span className="font-semibold text-ink">{title}</span>
              <span className="text-sm font-normal text-ink-secondary">{duration}</span>
            </H4>
          </SmallBlock>

          <div className="flex flex-wrap gap-2">
            <Badge className="text-xs">{forWhom}</Badge>
          </div>

          <SecondaryParagraph>{description}</SecondaryParagraph>
        </MediumBlock>

        <MediumBlock>
          <SmallBlock>
            <PrimaryParagraph className="text-sm font-semibold">
              {includes.title}
            </PrimaryParagraph>
            <UnorderedList
              items={includes.items}
              list="checkmark"
              variant="secondary"
            />
          </SmallBlock>

          <SmallBlock>
            <PrimaryParagraph className="text-sm font-semibold">
              {outcomes.title}
            </PrimaryParagraph>
            <UnorderedList
              items={outcomes.items}
              list="arrow"
              variant="secondary"
            />
          </SmallBlock>
        </MediumBlock>
      </MediumBlock>
    </Card>
  );
};

interface FeatureCardProps extends React.ComponentProps<typeof Card> {
  description: string
  icon: React.ReactNode
  number: string
  title: string
}

const FeatureCard = ({
  className,
  description,
  icon,
  number,
  title,
  ...props
}: FeatureCardProps) => {
  return (
    <Card
      className={cn("relative", className)}
      {...props}
    >
      <Badge
        className={
          `
            absolute top-4 right-4 size-6 justify-center
            p-0 font-mono text-xs font-semibold
          `
        }
      >
        {number}
      </Badge>

      <SmallBlock>
        <div className="flex items-center gap-3 pr-10">
          <div className={
            `
              flex size-10 shrink-0 items-center justify-center
              rounded-sm border border-border bg-surface-muted text-brand
            `
          }
          >
            {icon}
          </div>
          <H4 className="leading-tight break-words hyphens-auto">{title}</H4>
        </div>
        <SecondaryParagraph>{description}</SecondaryParagraph>
      </SmallBlock>
    </Card>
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
            {linkLabel}
          </Link>
        </MediumBlock>
      </article>
    </Card>
  );
};

interface StatusCardProps extends React.ComponentProps<typeof Card> {
  description: string
  icon: React.ReactNode
  title: string
}

const StatusCard = ({
  className,
  description,
  icon,
  title,
  ...props
}: StatusCardProps) => {
  return (
    <Card
      className={className}
      {...props}
    >
      <div className="flex items-start gap-3">
        <div className={
          `
            flex size-10 shrink-0 items-center justify-center
            rounded-sm border border-border bg-surface-muted text-brand
          `
        }
        >
          {icon}
        </div>
        <SmallBlock>
          <H4>{title}</H4>
          {
            description && (
              <SecondaryParagraph>{description}</SecondaryParagraph>
            )
          }
        </SmallBlock>
      </div>
    </Card>
  );
};

const ctaCardVariants = cva(
  undefined,
  {
    variants: {
      variant: {
        primary: `
          border-brand-border bg-brand-soft
          hover:border-brand
        `,
        secondary: `
          border-border bg-surface-muted
          hover:border-border-strong
        `,
      },
    },
  },
);

const ctaCardTitleVariants = cva(
  undefined,
  {
    variants: {
      variant: {
        primary: "text-brand",
        secondary: "text-ink",
      },
    },
  },
);

const ctaCardIconVariants = cva(
  `
    flex size-10 shrink-0 items-center justify-center
    rounded-sm border
  `,
  {
    variants: {
      variant: {
        primary: "border-brand-border bg-surface text-brand",
        secondary: "border-border bg-surface text-ink-muted",
      },
    },
  },
);

interface CtaCardProps
  extends React.ComponentProps<typeof Card>,
  VariantProps<typeof ctaCardVariants> {
  description: string
  icon?: React.ReactNode
  links: CtaLink[]
  title: string
}

const CtaCard = ({
  className,
  description,
  icon,
  links,
  title,
  variant,
  ...props
}: CtaCardProps) => {
  return (
    <Card
      className={
        cn(
          ctaCardVariants({ variant }),
          className,
        )
      }
      {...props}
    >
      <div className="flex items-start gap-3">
        {
          icon && (
            <div className={
              cn(ctaCardIconVariants({ variant }))
            }
            >
              {icon}
            </div>
          )
        }
        <MediumBlock className="h-full justify-between gap-4">
          <SmallBlock>
            <H4 className={
              cn(ctaCardTitleVariants({ variant }))
            }
            >
              {title}
            </H4>
            <SecondaryParagraph>{description}</SecondaryParagraph>
          </SmallBlock>
          <SmallBlock>
            <CtaGroup links={links} />
          </SmallBlock>
        </MediumBlock>
      </div>
    </Card>
  );
};

export {
  BlogCard,
  Card,
  CockpitPanel,
  CtaCard,
  DossierTab,
  ExtendedPackageCard,
  FeatureCard,
  LedgerCard,
  MetricCard,
  NumbersCard,
  PackageCard,
  ProjectCard,
  StatusCard,
};
