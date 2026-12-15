import { cn } from "@mileszko-landing-page/ui/classNames";
import { useState } from "react";

import {
  type ServiceId,
  servicesById,
  servicesCatalog,
} from "../constants/servicesCatalog";
import { ActionArrow } from "./ActionArrow";
import { AvatarImage } from "./AvatarImage";
import { Link } from "./Link";
import { VideoIntroModal } from "./VideoIntroModal";

interface HeroCockpitCardProps {
  className?: string
  copy: HeroCockpitCopy
  initialServiceId?: ServiceId
}

interface HeroCockpitCopy {
  authorName: string
  authorRole: string
  creditedLabel: string
  ctaLabel: string
  floorLabel: string
  safeStartLabel: string
  timelineLabel: string
  trackGroupLabel: string
  trackLabels: Record<ServiceId, string>
  videoCloseLabel: string
  videoDescription: string
  videoLabel: string
  videoTitle: string
}

const HeroCockpitCard = ({
  className,
  copy,
  initialServiceId = "mvp",
}: HeroCockpitCardProps) => {
  const [activeServiceId, setActiveServiceId] = useState<ServiceId>(
    initialServiceId,
  );
  const service = servicesById[activeServiceId];

  return (
    <div
      className={
        cn(
          `
            flex w-full flex-col overflow-hidden rounded-sm
            border border-cockpit-border bg-cockpit dot-matrix text-cockpit-ink
          `,
          className,
        )
      }
    >
      <div className="
        flex items-center gap-3 border-b border-cockpit-border
        p-4
      "
      >
        <AvatarImage
          alt={copy.authorName}
          className="size-12 border border-cockpit-border"
          decoding="async"
          height={48}
          src="/avatar.webp"
          width={48}
        />
        <div className="min-w-0">
          <p className="font-heading text-sm leading-5 font-semibold">
            {copy.authorName}
          </p>
          <p className="mt-0.5 text-xs leading-5 text-cockpit-muted">
            {copy.authorRole}
          </p>
        </div>
        <VideoIntroModal
          className="ml-auto shrink-0"
          closeLabel={copy.videoCloseLabel}
          description={copy.videoDescription}
          title={copy.videoTitle}
          triggerLabel={copy.videoLabel}
        />
      </div>

      <div className="flex flex-col p-4">
        <div
          aria-label={copy.trackGroupLabel}
          className="
            grid grid-cols-2 gap-1.5
            sm:grid-cols-3
          "
          role="group"
        >
          {
            servicesCatalog.map((serviceItem) => {
              const isActive = serviceItem.id === activeServiceId;

              return (
                <button
                  aria-pressed={isActive}
                  className={
                    cn(
                      `
                        flex cursor-pointer flex-col items-start gap-0.5
                        rounded-sm border px-2.5 py-1.5 text-left
                        transition-colors duration-200
                        last:col-span-2
                        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-bright
                        sm:last:col-span-1
                      `,
                      isActive ?
                        "border-brand-bright bg-cockpit-card text-cockpit-ink" :
                        `
                          border-cockpit-border text-cockpit-muted
                          hover:border-cockpit-muted hover:text-cockpit-ink
                        `,
                    )
                  }
                  key={serviceItem.id}
                  onClick={
                    () => {
                      setActiveServiceId(serviceItem.id);
                    }
                  }
                  type="button"
                >
                  <span className="font-mono text-[10px] tracking-wider text-brand-bright uppercase">
                    {serviceItem.module}
                  </span>
                  <span className="text-xs leading-4 font-medium">
                    {copy.trackLabels[serviceItem.id]}
                  </span>
                </button>
              );
            })
          }
        </div>

        <div className="
          mt-4 rounded-sm border border-dashed border-cockpit-border
          bg-cockpit-card/50 p-3.5
        "
        >
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-xs text-cockpit-muted">
              {copy.floorLabel}
            </span>
            <span className="
              text-right font-mono text-xs font-semibold whitespace-nowrap
              text-cockpit-ink
            "
            >
              {service.priceFromLabel}
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-3">
            <span className="text-xs text-cockpit-muted">
              {copy.timelineLabel}
            </span>
            <span className="text-right font-mono text-xs font-semibold text-cockpit-ink">
              {service.primaryTimeline}
            </span>
          </div>
          <div className="mt-3 border-t border-cockpit-border pt-3">
            <p className="text-xs text-cockpit-muted">
              {copy.safeStartLabel}
            </p>
            <p className="mt-1 text-xs leading-5 font-medium text-cockpit-ink">
              {service.entryTier.name}
              {" – "}
              <span className="font-mono whitespace-nowrap text-cockpit-muted">
                {service.entryTier.priceLabel}
              </span>
            </p>
            {
              service.entryTier.creditedOnProceed && (
                <p className="
                  mt-2 inline-flex rounded-sm border border-brand-bright/40
                  bg-brand/20 px-2 py-1 font-mono text-[10px]
                  font-semibold tracking-wide text-brand-bright uppercase
                "
                >
                  {copy.creditedLabel}
                </p>
              )
            }
          </div>
        </div>

        <Link
          className="mt-4 w-full"
          href={`/wycena?t=${service.id}`}
          size="sm"
          variant="cta-primary"
        >
          {copy.ctaLabel}
          <ActionArrow />
        </Link>
      </div>
    </div>
  );
};

export { HeroCockpitCard, type HeroCockpitCardProps, type HeroCockpitCopy };
