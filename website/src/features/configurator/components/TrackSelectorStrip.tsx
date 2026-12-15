import { cn } from "@mileszko-landing-page/ui/classNames";
import { useTranslation } from "react-i18next";

import { TRACK_CATALOG, TRACK_IDS, type TrackId } from "../index";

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
        lg:grid-cols-5
      "
      role="group"
    >
      {
        TRACK_IDS.map((trackId) => {
          const track = TRACK_CATALOG[trackId];
          const isActive = trackId === activeTrack;

          return (
            <button
              aria-pressed={isActive}
              className={
                cn(
                  `
                    group flex cursor-pointer flex-col items-start
                    gap-1 rounded-sm border p-3 text-left
                    transition-colors duration-200
                    last:col-span-2
                    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
                    sm:last:col-span-1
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
                    "font-mono text-xs font-semibold tracking-wider",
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
                    "font-heading text-sm leading-5 font-semibold",
                    isActive ? "text-brand" : "text-ink",
                  )
                }
              >
                {track.shortTitle}
              </span>
            </button>
          );
        })
      }
    </div>
  );
};

export { TrackSelectorStrip };
