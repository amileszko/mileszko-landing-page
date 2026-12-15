import { cn } from "@mileszko-landing-page/ui/classNames";
import { type JSX } from "react";
import { useTranslation } from "react-i18next";

import { DIRECTION_FILTERS, type DirectionFilter } from "../directionFilter";

interface DirectionFilterControlProps {
  direction: DirectionFilter
  onChange: (direction: DirectionFilter) => void
}

const DirectionFilterControl = ({
  direction,
  onChange,
}: DirectionFilterControlProps): JSX.Element => {
  const { t } = useTranslation();

  return (
    <div
      aria-label={t("inbox:directionFilterLabel")}
      className="mt-4 flex flex-wrap gap-2"
      role="radiogroup"
    >
      {
        DIRECTION_FILTERS.map(filter => (
          <label
            className="relative inline-flex"
            key={filter}
          >
            <input
              checked={direction === filter}
              className="
                peer absolute inset-0 z-10 cursor-pointer
                opacity-0
              "
              name="message-direction"
              onChange={
                () => {
                  onChange(filter);
                }
              }
              type="radio"
              value={filter}
            />
            <span
              className={
                cn(
                  `
                    inline-flex cursor-pointer items-center rounded-sm border
                    px-3 py-1.5 text-xs font-medium transition-colors
                    peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand
                  `,
                  direction === filter ?
                    "border-brand bg-brand-soft font-semibold text-brand" :
                    `
                      border-border bg-surface text-ink-secondary
                      hover:border-border-strong hover:bg-surface-muted hover:text-ink
                    `,
                )
              }
            >
              {t(`inbox:direction.${filter}`)}
            </span>
          </label>
        ))
      }
    </div>
  );
};

export { DirectionFilterControl };
