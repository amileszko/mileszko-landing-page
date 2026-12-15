import { Button } from "@mileszko-landing-page/ui";
import { cn } from "@mileszko-landing-page/ui/classNames";
import { trackBookCallClick } from "@utils/gtmUtils";

import { ActionLabel } from "./ActionLabel";

interface CtaGroupProps extends React.ComponentProps<"div"> {
  links: CtaLink[]
  size?: "lg" | "md" | "sm"
}

interface CtaLink {
  description?: string
  download?: boolean
  external?: boolean
  href: string
  label: string
  variant?: "primary" | "secondary"
}

const CtaGroup = ({
  className,
  links,
  size = "md",
  ...props
}: CtaGroupProps) => {
  return (
    <div
      className={
        cn(
          `
            flex w-full flex-col gap-4
            sm:flex-row sm:flex-wrap sm:items-start
          `,
          className,
        )
      }
      {...props}
    >
      {
        links.map(({
          description,
          download,
          external,
          href,
          label,
          variant = "primary",
        }) => (
          <div
            className="
              flex w-full flex-col gap-2
              sm:w-auto
            "
            key={`${variant}-${href}`}
          >
            <Button
              asChild
              className="
                w-full
                sm:w-auto
              "
              size={size}
              variant={variant === "primary" ? "cta-primary" : "cta-secondary"}
            >
              <a
                download={download}
                href={href}
                onClick={
                  href.startsWith("https://cal.com/") ?
                    () => {
                      trackBookCallClick("cta-group");
                    } :
                    undefined
                }
                rel={external ? "noopener noreferrer" : undefined}
                target={external ? "_blank" : undefined}
              >
                <ActionLabel
                  addArrow
                  direction={external ? "external" : "forward"}
                >
                  {label}
                </ActionLabel>
              </a>
            </Button>
            {
              description && (
                <p className="max-w-xs text-xs text-ink-muted">
                  {description}
                </p>
              )
            }
          </div>
        ))
      }
    </div>
  );
};

export { CtaGroup };
export type { CtaLink };
