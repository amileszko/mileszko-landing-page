import { cn } from "@mileszko-landing-page/ui/classNames";
import { cva, type VariantProps } from "class-variance-authority";

const filterPillVariants = cva(
  `
    cursor-pointer rounded-sm border px-3.5 py-2
    text-left text-xs font-medium whitespace-normal transition-colors
    duration-150 outline-none
    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
    sm:text-sm
  `,
  {
    defaultVariants: { active: false },
    variants: {
      active: {
        false: `
          border-border bg-surface text-ink-secondary
          hover:border-border-strong hover:bg-surface-muted hover:text-ink
        `,
        true: "border-brand bg-brand-soft font-semibold text-brand",
      },
    },
  },
);

interface FilterPillProps
  extends React.ComponentProps<"button">,
  VariantProps<typeof filterPillVariants> {}

const FilterPill = ({
  active = false,
  className,
  type = "button",
  ...props
}: FilterPillProps) => (
  <button
    className={
      cn(
        filterPillVariants({ active }),
        className,
      )
    }
    type={type}
    {...props}
  />
);

export { FilterPill, type FilterPillProps, filterPillVariants };
