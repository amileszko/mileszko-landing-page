import { cn } from "@mileszko-landing-page/ui/classNames";

import { ActionLabel } from "./ActionLabel";
import { H3 } from "./Header";
import { Link } from "./Link";

interface CaseSummaryCardProps extends React.ComponentProps<"article"> {
  category: string
  effect: string
  effectLabel: string
  href: string
  linkLabel: string
  problem: string
  problemLabel: string
  role?: string
  solution: string
  solutionLabel: string
  title: string
}

const CaseSummaryCard = ({
  category,
  className,
  effect,
  effectLabel,
  href,
  linkLabel,
  problem,
  problemLabel,
  role,
  solution,
  solutionLabel,
  title,
  ...props
}: CaseSummaryCardProps) => (
  <article
    className={
      cn(
        `
          flex h-full flex-col overflow-hidden rounded-sm
          border border-border bg-surface shadow-xs transition-[border-color,box-shadow]
          duration-150
          hover:border-brand/60 hover:shadow-sm
        `,
        className,
      )
    }
    {...props}
  >
    <div className="
      flex flex-wrap items-center justify-between gap-2
      bg-cockpit px-5 py-2.5
    "
    >
      <span className="
        font-mono text-xs font-semibold tracking-wider text-brand-bright
        uppercase
      "
      >
        {category}
      </span>
      {
        role && (
          <span className="font-mono text-[11px] text-cockpit-muted">
            {role}
          </span>
        )
      }
    </div>

    <div className="
      flex flex-1 flex-col gap-4 p-5
      md:p-6
    "
    >
      <H3 className="text-h4">{title}</H3>
      <div className="flex flex-col gap-3">
        <div className="border-b border-border pb-3">
          <p className="font-mono text-[10px] tracking-wider text-ink-muted uppercase">
            {problemLabel}
          </p>
          <p className="mt-1 text-sm leading-6 text-ink-secondary">
            {problem}
          </p>
        </div>
        <div className="border-b border-border pb-3">
          <p className="font-mono text-[10px] tracking-wider text-ink-muted uppercase">
            {solutionLabel}
          </p>
          <p className="mt-1 text-sm leading-6 text-ink-secondary">
            {solution}
          </p>
        </div>
      </div>

      <div className="
        rounded-sm border border-brand-border bg-brand-soft/70 px-3.5
        py-2.5
      "
      >
        <span className="
          font-mono text-[10px] font-semibold tracking-wider text-brand
          uppercase
        "
        >
          {effectLabel}
        </span>
        <p className="mt-1 text-sm leading-6 font-medium text-ink">
          {effect}
        </p>
      </div>

      <Link
        className="mt-auto w-fit"
        href={href}
        variant="cta-link"
      >
        <ActionLabel>{linkLabel}</ActionLabel>
      </Link>
    </div>
  </article>
);

export { CaseSummaryCard, type CaseSummaryCardProps };
