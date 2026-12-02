import { cn } from "@utils/classNameUtils";

const Badge = ({
  className,
  ...props
}: React.ComponentProps<"div">) => (
  <div
    className={
      cn(
        `
          inline-flex w-fit items-center justify-center gap-2
          rounded-sm border border-brand-border bg-brand-soft px-3
          py-1.5 text-sm font-medium break-words hyphens-auto
          text-brand
        `,
        className,
      )
    }
    {...props}
  />
);

export { Badge };
