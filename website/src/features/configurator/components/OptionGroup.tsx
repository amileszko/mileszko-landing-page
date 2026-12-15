import { cn } from "@mileszko-landing-page/ui/classNames";
import { type ReactNode } from "react";

interface OptionGroupProps {
  children: ReactNode
  hideLegend?: boolean
  hint?: string
  label: string
}

const OptionGroup = ({
  children,
  hideLegend = false,
  hint,
  label,
}: OptionGroupProps) => (
  <fieldset className="min-w-0">
    <legend
      className={
        cn(
          `
            mb-2 font-mono text-xs font-semibold tracking-wider
            text-ink-secondary uppercase
          `,
          hideLegend && "sr-only",
        )
      }
    >
      {label}
    </legend>
    {
      hint && (
        <p className="mb-3 text-xs leading-5 text-ink-muted">
          {hint}
        </p>
      )
    }
    <div className="space-y-2">
      {children}
    </div>
  </fieldset>
);

export { OptionGroup };
