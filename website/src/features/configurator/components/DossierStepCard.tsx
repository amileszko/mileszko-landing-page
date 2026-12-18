import { cn } from "@mileszko-landing-page/ui/classNames";
import { Check } from "lucide-react";
import { type ReactNode, useId } from "react";
import { useTranslation } from "react-i18next";

interface DossierStepCardProps {
  baselineLabel?: string
  children: ReactNode
  className?: string
  hint?: string
  number: number
  title: string
}

const DossierStepCard = ({
  baselineLabel,
  children,
  className,
  hint,
  number,
  title,
}: DossierStepCardProps) => {
  const { t } = useTranslation("configurator");
  const headingId = useId();
  const stepNumber = String(number)
    .padStart(2, "0");

  return (
    <section
      aria-labelledby={headingId}
      className={
        cn(
          `
            rounded-sm border border-border bg-surface p-5
            shadow-sm
            sm:p-6
          `,
          className,
        )
      }
    >
      <p className="
        font-mono text-xs font-semibold tracking-wider text-brand
        uppercase
      "
      >
        {t("step.kicker", { number: stepNumber })}
      </p>
      <h2
        className="mt-2 font-heading text-h3 font-semibold text-ink"
        id={headingId}
      >
        {title}
      </h2>
      {
        hint && (
          <p className="mt-1 text-sm leading-6 text-ink-muted">
            {hint}
          </p>
        )
      }
      <div className="mt-5 space-y-4">
        {
          baselineLabel && (
            <div className="
              flex items-start justify-between gap-3 rounded-sm
              border border-brand-border bg-brand-soft/60 px-4 py-3
            "
            >
              <span className="flex min-w-0 items-start gap-2.5">
                <Check
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-brand"
                  strokeWidth={2.25}
                />
                <span className="text-sm leading-5 font-medium text-ink">
                  {baselineLabel}
                </span>
              </span>
              <span className="shrink-0 font-mono text-xs font-semibold text-brand">
                {t("step.includedBadge")}
              </span>
            </div>
          )
        }
        {children}
      </div>
    </section>
  );
};

export { DossierStepCard };
