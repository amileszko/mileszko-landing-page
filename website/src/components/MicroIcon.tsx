import { cn } from "@mileszko-landing-page/ui/classNames";
import { type LucideIcon } from "lucide-react";

interface MicroIconProps {
  className?: string
  icon: LucideIcon
}

const MicroIcon = ({
  className,
  icon: Icon,
}: MicroIconProps) => (
  <span
    className={
      cn(
        `
          flex size-8 shrink-0 items-center justify-center
          rounded-sm border border-brand-border bg-brand-soft/70 text-brand
        `,
        className,
      )
    }
  >
    <Icon
      aria-hidden="true"
      className="size-4"
      strokeWidth={1.75}
    />
  </span>
);

export { MicroIcon, type MicroIconProps };
