import { cn } from "@mileszko-landing-page/ui/classNames";
import { cva, type VariantProps } from "class-variance-authority";

const badgeVariants = cva(
  `
    inline-flex w-fit items-center justify-center gap-1.5
    rounded-sm border px-2.5 py-1 font-mono
    text-xs font-semibold tracking-wider break-words uppercase
  `,
  {
    defaultVariants: { tone: "brand" },
    variants: {
      tone: {
        brand: "border-brand-border bg-brand-soft text-brand",
        muted: "border-border-strong/60 bg-canvas-alt/80 text-ink",
        neutral: "border-border bg-surface text-ink-secondary",
        signal: "border-warning-200 bg-signal-bg text-signal-ink",
        success: "border-success-200 bg-success-50 text-success-700",
      },
    },
  },
);

interface BadgeProps
  extends React.ComponentProps<"div">,
  VariantProps<typeof badgeVariants> {}

const Badge = ({
  className,
  tone,
  ...props
}: BadgeProps) => (
  <div
    className={cn(badgeVariants({ tone }), className)}
    {...props}
  />
);

export { Badge, badgeVariants };
