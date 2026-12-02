import { ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import { Link } from "../Link";
import {
  NavigationMenu,
  type NavigationMenuLinkProps,
} from "./NavigationMenu/NavigationMenu";
import { NavigationMenuItem } from "./NavigationMenu/NavigationMenuItem";
import { NavigationMenuLink } from "./NavigationMenu/NavigationMenuLink";
import { NavigationMenuList } from "./NavigationMenu/NavigationMenuList";

interface DesktopNavigationMenuProps extends
  React.ComponentProps<typeof NavigationMenu> {
  links: NavigationMenuLinkProps[]
  services: NavigationMenuLinkProps[]
}

const DesktopNavigationMenu = ({
  links,
  services,
  ...props
}: DesktopNavigationMenuProps) => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );

  return (
    <NavigationMenu {...props}>
      <NavigationMenuList>
        <NavigationMenuItem value="home">
          <NavigationMenuLink asChild href={t("paths:home")}>
            <Link
              aria-label={`${t("navigation:logo.title")} ${t("common:structuredData.owner.name")} — ${t("navigation:logo.label")}`}
              className="gap-2 py-1"
              href={t("paths:home")}
              variant="navigation-link"
            >
              <span className={
                `
                  rounded-sm border-l-[3px] border-brand-spine bg-cockpit px-2
                  py-1 font-mono text-xs font-semibold tracking-wider
                  text-canvas
                `
              }
              >
                {t("navigation:logo.title")}
              </span>
              <span className="font-heading text-sm font-semibold tracking-[-0.02em]">
                {t("common:structuredData.owner.name")}
              </span>
            </Link>
          </NavigationMenuLink>
        </NavigationMenuItem>

        <li className="flex items-center gap-6">
          <ul className="flex items-center gap-6">
            <li className="relative">
              <details className="group">
                <summary
                  className={
                    `
                      flex cursor-pointer list-none items-center gap-1
                      py-2 text-sm font-medium text-ink-secondary transition-colors
                      hover:text-brand
                      [&::-webkit-details-marker]:hidden
                    `
                  }
                >
                  {t("navigation:services")}
                  <ChevronDown
                    aria-hidden="true"
                    className="
                      size-3.5 transition-transform
                      group-open:rotate-180
                    "
                    strokeWidth={2}
                  />
                </summary>
                <div className={
                  `
                    absolute top-full left-0 z-40 mt-2
                    w-72 rounded-sm border border-border bg-surface
                    p-2 shadow-lg
                  `
                }
                >
                  {
                    services.map(service => (
                      <a
                        className={
                          `
                            block rounded-sm px-3 py-2 text-sm
                            text-ink-secondary transition-colors
                            hover:bg-surface-muted hover:text-ink
                          `
                        }
                        href={service.path}
                        key={service.name}
                      >
                        {service.name}
                      </a>
                    ))
                  }
                </div>
              </details>
            </li>

            {
              links.map(link => (
                <NavigationMenuItem key={link.name} value={link.name}>
                  <NavigationMenuLink asChild href={link.path}>
                    <Link
                      className="
                        py-2 text-sm font-medium text-ink-secondary
                        hover:text-brand
                      "
                      href={link.path}
                      variant="navigation-link"
                    >
                      {link.name}
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))
            }
          </ul>
        </li>

        <li>
          <Link
            className="px-4 py-2 text-xs shadow-none"
            href={t("paths:contactForm")}
            variant="cta-primary"
          >
            {t("navigation:quote")}
            <span aria-hidden="true">→</span>
          </Link>
        </li>
      </NavigationMenuList>
    </NavigationMenu>
  );
};

export { DesktopNavigationMenu };
