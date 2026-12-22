import { cn } from "@mileszko-landing-page/ui/classNames";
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
              rounded-sm border border-dashed border-border-strong bg-surface-muted
              px-4 py-3
            "
            >
              <p className="
                font-mono text-xs font-semibold tracking-wider text-ink-secondary
                uppercase
              "
              >
                {t("step.includedBadge")}
              </p>
              <p className="mt-1 text-sm leading-6 text-ink">
                {baselineLabel}
              </p>
            </div>
          )
        }
        {children}
      </div>
    </section>
  );
};

export { DossierStepCard };
