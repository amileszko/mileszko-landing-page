import { cn } from "@mileszko-landing-page/ui/classNames";
import { type ReactNode, useId } from "react";
import { useTranslation } from "react-i18next";

interface DossierStepCardProps {
  children: ReactNode
  className?: string
  hint?: string
  number: number
  title: string
}

const DossierStepCard = ({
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
        {children}
      </div>
    </section>
  );
};

export { DossierStepCard };
