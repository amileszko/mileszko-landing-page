import { cn } from "@mileszko-landing-page/ui/classNames";
import { trackBookCallClick } from "@utils/gtmUtils";
import { type ReactNode } from "react";

import { ActionLabel } from "../ActionLabel";
import { CockpitPanel } from "../Card";
import { H2, H3, MonoLabel } from "../Header";
import { Link } from "../Link";
import { Section } from "../Section";

interface ServiceClosingAction {
  ctaLabel: string
  description: string
  external?: boolean
  eyebrow: string
  href: string
  title: string
  trackingPlacement?: string
  variant?: "cta-cockpit-secondary" | "cta-primary"
}

interface ServiceClosingCockpitProps {
  actions: ServiceClosingAction[]
  className?: string
  eyebrow?: string
  footer?: ReactNode
  surface?: "alt" | "default"
  title: string
}

const ServiceClosingCockpit = ({
  actions,
  className,
  eyebrow,
  footer,
  surface,
  title,
}: ServiceClosingCockpitProps) => (
  <Section
    className={cn("", className)}
    density="compact"
    surface={surface}
  >
    <CockpitPanel tab={eyebrow}>
      <H2 className="max-w-3xl text-cockpit-ink">{title}</H2>
      <div className="
        mt-6 grid gap-4
        lg:grid-cols-3
      "
      >
        {
          actions.map(action => (
            <div
              className="
                flex h-full flex-col gap-3 rounded-sm
                border border-cockpit-border bg-cockpit-card p-5
              "
              key={action.eyebrow}
            >
              <MonoLabel className="text-brand-bright">
                {action.eyebrow}
              </MonoLabel>
              <H3 className="text-cockpit-ink">{action.title}</H3>
              <p className="text-sm leading-6 text-cockpit-muted">
                {action.description}
              </p>
              <Link
                className="mt-auto w-full"
                href={action.href}
                onClick={
                  action.trackingPlacement ?
                    () => {
                      if (action.trackingPlacement) {
                        trackBookCallClick(action.trackingPlacement);
                      }
                    } :
                    undefined
                }
                rel={action.external ? "noopener noreferrer" : undefined}
                size="sm"
                target={action.external ? "_blank" : undefined}
                variant={action.variant ?? "cta-cockpit-secondary"}
              >
                <ActionLabel
                  addArrow
                  direction={action.external ? "external" : "forward"}
                >
                  {action.ctaLabel}
                </ActionLabel>
              </Link>
            </div>
          ))
        }
      </div>
      {
        footer && (
          <div className="mt-6 border-t border-cockpit-border pt-4">
            {footer}
          </div>
        )
      }
    </CockpitPanel>
  </Section>
);

export {
  type ServiceClosingAction,
  ServiceClosingCockpit,
  type ServiceClosingCockpitProps,
};
