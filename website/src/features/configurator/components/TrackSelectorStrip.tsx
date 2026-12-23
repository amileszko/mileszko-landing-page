import { cn } from "@mileszko-landing-page/ui/classNames";
import { useTranslation } from "react-i18next";

import {
  getTrackEntryPriceLabel,
  TRACK_CATALOG,
  TRACK_IDS,
  type TrackId,
} from "../index";

interface TrackSelectorStripProps {
  activeTrack: TrackId
  onTrackChange: (track: TrackId) => void
}

const TrackSelectorStrip = ({
  activeTrack,
  onTrackChange,
}: TrackSelectorStripProps) => {
  const { t } = useTranslation("configurator");

  return (
    <div
      aria-label={t("trackSelector.label")}
      className="
        grid grid-cols-2 gap-2
        sm:grid-cols-3
        xl:grid-cols-5
      "
      role="group"
    >
      {
        TRACK_IDS.map((trackId) => {
          const track = TRACK_CATALOG[trackId];
          const entryPriceLabel = getTrackEntryPriceLabel(trackId);
          const isActive = trackId === activeTrack;

          return (
            <button
              aria-pressed={isActive}
              className={
                cn(
                  `
                    group grid min-w-0 cursor-pointer grid-cols-[auto_1fr]
                    items-baseline gap-x-2 gap-y-1 rounded-sm border
                    px-2.5 py-2 text-left transition-colors duration-200
                    last:col-span-2
                    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
                    sm:p-3
                    sm:last:col-span-1
                    xl:flex xl:flex-col xl:items-start xl:gap-1 xl:px-2.5
                  `,
                  isActive ?
                    "border-brand bg-brand-soft" :
                    `
                      border-border bg-surface
                      hover:border-border-strong hover:bg-surface-muted
                    `,
                )
              }
              key={trackId}
              onClick={
                () => {
                  onTrackChange(trackId);
                }
              }
              type="button"
            >
              <span
                className={
                  cn(
                    `
                      col-start-1 row-start-1 font-mono text-xs font-semibold
                      tracking-wider
                      xl:order-1
                    `,
                    isActive ?
                      "text-brand" :
                      `
                        text-ink-muted
                        group-hover:text-ink-secondary
                      `,
                  )
                }
              >
                {track.moduleCode}
              </span>
              <span
                className={
                  cn(
                    `
                      col-span-2 row-start-2 font-heading text-sm leading-5
                      font-semibold
                      xl:order-2 xl:text-[13px] xl:leading-[1.15rem]
                    `,
                    isActive ? "text-brand" : "text-ink",
                  )
                }
              >
                {track.shortTitle}
              </span>
              {
                entryPriceLabel && (
                  <span
                    className={
                      cn(
                        `
                          col-start-2 row-start-1 justify-self-end font-mono text-[11px]
                          leading-4 whitespace-nowrap tabular-nums
                          xl:order-3 xl:mt-auto xl:pt-0.5
                        `,
                        isActive ?
                          "text-brand" :
                          `
                            text-ink-muted
                            group-hover:text-ink-secondary
                          `,
                      )
                    }
                  >
                    {entryPriceLabel}
                  </span>
                )
              }
            </button>
          );
        })
      }
    </div>
  );
};

export { TrackSelectorStrip };
