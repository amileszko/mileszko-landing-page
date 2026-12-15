import { cn } from "@mileszko-landing-page/ui/classNames";
import { useTranslation } from "react-i18next";

import {
  getServiceById,
  type ServiceId,
} from "../../constants/servicesCatalog";
import { ActionArrow } from "../ActionArrow";
import { CtaGroup } from "../CtaGroup";
import { H1, MonoLabel } from "../Header";
import { Link } from "../Link";
import { PrimaryParagraph } from "../Paragraph";

interface ServiceHeroCockpitCopy {
  kicker?: string
  lead: string
  ledgerCtaLabel: string
  ledgerFootnote?: string
  ledgerRows: {
    badge?: string
    label: string
    value: string
  }[]
  ledgerTitle: string
  primaryCta: {
    description?: string
    label: string
  }
  secondaryCta?: {
    description?: string
    label: string
  }
  title: string
}

interface ServiceHeroCockpitProps {
  className?: string
  configuratorHref?: string
  copy: ServiceHeroCockpitCopy
  serviceId: ServiceId
}

const ServiceHeroCockpit = ({
  className,
  configuratorHref,
  copy,
  serviceId,
}: ServiceHeroCockpitProps) => {
  const { t } = useTranslation();
  const service = getServiceById(serviceId);
  const ctaHref = configuratorHref ?? `/wycena?t=${service.id}`;

  return (
    <div
      className={
        cn(
          `
            grid w-full gap-8
            lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start
          `,
          className,
        )
      }
    >
      <div className="flex min-w-0 flex-col gap-5">
        {
          copy.kicker && (
            <p className="
              w-fit rounded-sm border border-border bg-surface
              px-3 py-1.5 font-mono text-xs font-semibold
              tracking-wider text-ink-secondary uppercase
            "
            >
              {copy.kicker}
            </p>
          )
        }
        <H1>{copy.title}</H1>
        <PrimaryParagraph className="max-w-2xl text-ink-secondary">
          {copy.lead}
        </PrimaryParagraph>
        <CtaGroup
          className="xl:flex-nowrap"
          links={
            [
              {
                description: copy.primaryCta.description,
                href: ctaHref,
                label: copy.primaryCta.label,
                variant: "primary",
              },
              ...(copy.secondaryCta ?
                [{
                  description: copy.secondaryCta.description,
                  external: true,
                  href: t("paths:calendar"),
                  label: copy.secondaryCta.label,
                  variant: "secondary" as const,
                }] :
                []),
            ]
          }
          size="md"
        />
      </div>

      <div className="
        flex w-full flex-col overflow-hidden rounded-sm
        border border-cockpit-border bg-cockpit dot-matrix text-cockpit-ink
      "
      >
        <div className="
          flex items-center justify-between gap-3 border-b
          border-cockpit-border p-4
        "
        >
          <MonoLabel className="text-brand-bright">
            {service.module}
          </MonoLabel>
          <MonoLabel className="text-cockpit-muted">
            {copy.ledgerTitle}
          </MonoLabel>
        </div>

        <div className="flex flex-col gap-3 p-4">
          <p className="font-heading text-h4 font-semibold text-cockpit-ink">
            {service.name}
          </p>
          <div className="flex flex-col divide-y divide-cockpit-border">
            {
              copy.ledgerRows.map(row => (
                <div
                  className="
                    flex items-start justify-between gap-4 py-2.5
                    first:pt-0
                    last:pb-0
                  "
                  key={row.label}
                >
                  <span className="text-xs leading-5 text-cockpit-muted">
                    {row.label}
                  </span>
                  <span className="text-right">
                    <span className="
                      block font-mono text-xs font-semibold whitespace-nowrap
                      text-cockpit-ink
                    "
                    >
                      {row.value}
                    </span>
                    {
                      row.badge && (
                        <span className="
                          mt-1 inline-flex rounded-sm border border-brand-bright/40
                          bg-brand/20 px-2 py-0.5 font-mono text-[10px]
                          font-semibold tracking-wide text-brand-bright uppercase
                        "
                        >
                          {row.badge}
                        </span>
                      )
                    }
                  </span>
                </div>
              ))
            }
          </div>

          {
            copy.ledgerFootnote && (
              <p className="text-xs leading-5 text-cockpit-muted">
                {copy.ledgerFootnote}
              </p>
            )
          }

          <Link
            className="mt-1 w-full"
            href={ctaHref}
            size="sm"
            variant="cta-primary"
          >
            {copy.ledgerCtaLabel}
            <ActionArrow />
          </Link>
        </div>
      </div>
    </div>
  );
};

export {
  ServiceHeroCockpit,
  type ServiceHeroCockpitCopy,
  type ServiceHeroCockpitProps,
};
