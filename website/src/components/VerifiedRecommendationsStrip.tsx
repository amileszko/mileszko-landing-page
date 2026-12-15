import { Status } from "@mileszko-landing-page/ui";
import { cn } from "@mileszko-landing-page/ui/classNames";

import { ActionLabel } from "./ActionLabel";
import { MonoLabel } from "./Header";
import { Link } from "./Link";

interface VerifiedRecommendation {
  company?: string
  linkedinUrl?: string
  name: string
  quote: string
  role: string
}

interface VerifiedRecommendationsStripProps {
  badges?: string[]
  className?: string
  emptyLabel?: string
  heading?: string
  items: VerifiedRecommendation[]
  links?: {
    external?: boolean
    href: string
    label: string
  }[]
  verifiedLabel: string
}

const VerifiedRecommendationsStrip = ({
  badges = [],
  className,
  emptyLabel,
  heading,
  items,
  links = [],
  verifiedLabel,
}: VerifiedRecommendationsStripProps) => {
  if (items.length === 0 && badges.length === 0 && links.length === 0) {
    return;
  }

  const hasQuotes = items.length > 0;

  return (
    <section className={cn("flex w-full flex-col gap-4", className)}>
      {
        hasQuotes && heading && (
          <h3 className="font-heading text-h4 font-semibold text-ink">
            {heading}
          </h3>
        )
      }
      {
        !hasQuotes && emptyLabel && (
          <MonoLabel className="text-ink-secondary">
            {emptyLabel}
          </MonoLabel>
        )
      }
      {
        hasQuotes ?
          (
            <div className="
              grid gap-4
              md:grid-cols-2
              lg:grid-cols-3
            "
            >
              {
                items.map(item => (
                  <figure
                    className="
                      flex h-full flex-col justify-between rounded-sm
                      border border-border bg-surface p-5
                    "
                    key={`${item.name}-${item.quote}`}
                  >
                    <blockquote className="text-sm leading-6 text-ink-secondary">
                      „
                      {item.quote}
                      ”
                    </blockquote>
                    <figcaption className="mt-4 border-t border-border pt-3">
                      <p className="font-heading text-sm font-semibold text-ink">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-xs leading-5 text-ink-muted">
                        {item.role}
                        {item.company ? `, ${item.company}` : ""}
                      </p>
                      {
                        item.linkedinUrl && (
                          <Link
                            className="mt-2"
                            href={item.linkedinUrl}
                            rel="noopener noreferrer"
                            target="_blank"
                            variant="cta-link"
                          >
                            <ActionLabel direction="external">{verifiedLabel}</ActionLabel>
                          </Link>
                        )
                      }
                    </figcaption>
                  </figure>
                ))
              }
            </div>
          ) :
          (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-2">
                {
                  badges.map(badge => (
                    <Status key={badge}>{badge}</Status>
                  ))
                }
              </div>
              {
                links.length > 0 && (
                  <div className="flex flex-wrap gap-4">
                    {
                      links.map(link => (
                        <Link
                          href={link.href}
                          key={link.href}
                          rel={link.external ? "noopener noreferrer" : undefined}
                          target={link.external ? "_blank" : undefined}
                          variant="cta-link"
                        >
                          <ActionLabel
                            direction={link.external ? "external" : "forward"}
                          >
                            {link.label}
                          </ActionLabel>
                        </Link>
                      ))
                    }
                  </div>
                )
              }
            </div>
          )
      }
    </section>
  );
};

export {
  type VerifiedRecommendation,
  VerifiedRecommendationsStrip,
  type VerifiedRecommendationsStripProps,
};
