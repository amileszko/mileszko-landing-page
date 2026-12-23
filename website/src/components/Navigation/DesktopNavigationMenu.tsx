import { cn } from "@mileszko-landing-page/ui/classNames";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import { ActionArrow } from "../ActionArrow";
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

interface ServicesDropdownProps {
  services: NavigationMenuLinkProps[]
}

const ServicesDropdown = ({
  services,
}: ServicesDropdownProps) => {
  type CloseTimeout = ReturnType<typeof setTimeout>;

  const { locale, urlOriginal } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const [isOpen, setIsOpen] = useState(false);
  const closeTimeoutRef = useRef<CloseTimeout | undefined>(undefined);
  const openedByHoverRef = useRef(false);
  const rootRef = useRef<HTMLLIElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const currentPath = urlOriginal.split(/[?#]/)[0];
  const isServicesActive = currentPath === t("paths:offer") ||
    services.some(service => service.path === currentPath);

  const cancelClose = () => {
    if (closeTimeoutRef.current !== undefined) {
      globalThis.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = undefined;
    }
  };

  const openMenu = (openedByHover = false) => {
    cancelClose();
    openedByHoverRef.current = openedByHover;
    setIsOpen(true);
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimeoutRef.current = globalThis.setTimeout(
      () => {
        setIsOpen(false);
        closeTimeoutRef.current = undefined;
      },
      120,
    );
  };

  useEffect(
    () => () => {
      if (closeTimeoutRef.current !== undefined) {
        globalThis.clearTimeout(closeTimeoutRef.current);
      }
    },
    [],
  );

  useEffect(
    () => {
      if (!isOpen) {
        return;
      }

      const onPointerDown = (event: PointerEvent) => {
        if (!rootRef.current?.contains(event.target as Node)) {
          setIsOpen(false);
        }
      };

      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          setIsOpen(false);
          triggerRef.current?.focus();
        }
      };

      document.addEventListener("pointerdown", onPointerDown);
      document.addEventListener("keydown", onKeyDown);

      return () => {
        document.removeEventListener("pointerdown", onPointerDown);
        document.removeEventListener("keydown", onKeyDown);
      };
    },
    [isOpen],
  );

  return (
    <li
      className="relative flex items-center"
      onPointerEnter={
        (event) => {
          if (event.pointerType === "mouse") {
            openMenu(true);
          }
        }
      }
      onPointerLeave={
        (event) => {
          if (event.pointerType === "mouse") {
            scheduleClose();
          }
        }
      }
      ref={rootRef}
    >
      <button
        aria-controls="desktop-services-menu"
        aria-current={isServicesActive ? "page" : undefined}
        aria-expanded={isOpen}
        aria-haspopup="true"
        className={
          cn(
            `
              relative flex cursor-pointer items-center gap-1
              rounded-sm border px-2.5 py-1.5 text-sm
              whitespace-nowrap transition-colors outline-none
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
            `,
            isServicesActive ?
              `
                border-brand-border bg-brand-soft/80 font-semibold text-ink
                hover:text-brand
              ` :
              `
                border-transparent font-medium text-ink-secondary
                hover:bg-surface-muted/70 hover:text-brand
              `,
          )
        }
        onClick={
          (event) => {
            if (event.detail === 0) {
              openedByHoverRef.current = false;
              setIsOpen(value => !value);
              return;
            }

            if (openedByHoverRef.current) {
              openedByHoverRef.current = false;
              cancelClose();
              setIsOpen(true);
              return;
            }

            setIsOpen(value => !value);
          }
        }
        ref={triggerRef}
        type="button"
      >
        {t("navigation:services")}
        <ChevronDown
          aria-hidden="true"
          className={
            cn(
              "size-3.5 transition-transform",
              isOpen && "rotate-180",
            )
          }
          strokeWidth={2}
        />
      </button>

      {
        isOpen && (
          <div
            aria-label={t("navigation:services")}
            className={
              `
                absolute top-full left-0 z-40 mt-2
                w-96 max-w-[calc(100vw-2rem)] rounded-sm border border-border
                bg-surface p-2 shadow-lg
              `
            }
            id="desktop-services-menu"
            onPointerEnter={
              (event) => {
                if (event.pointerType === "mouse") {
                  cancelClose();
                }
              }
            }
            onPointerLeave={
              (event) => {
                if (event.pointerType === "mouse") {
                  scheduleClose();
                }
              }
            }
            role="region"
          >
            <a
              aria-current={currentPath === t("paths:offer") ? "page" : undefined}
              className={
                cn(
                  `
                    block rounded-sm border-b border-l-2 border-border
                    px-3 py-2.5 text-sm font-semibold text-ink
                    transition-colors outline-none
                    hover:bg-surface-muted
                    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
                  `,
                  currentPath === t("paths:offer") ?
                    "rounded-r-sm border-l-brand bg-brand-soft/75" :
                    "border-l-transparent",
                )
              }
              href={t("paths:offer")}
              onClick={
                () => {
                  setIsOpen(false);
                }
              }
            >
              {t("navigation:servicesOverview")}
            </a>
            {
              services.map(service => (
                <a
                  aria-current={currentPath === service.path ? "page" : undefined}
                  className={
                    cn(
                      `
                        flex items-start gap-3 rounded-sm border-l-2
                        px-3 py-2.5 transition-colors outline-none
                        hover:bg-surface-muted
                        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
                      `,
                      currentPath === service.path ?
                        "rounded-r-sm border-l-brand bg-brand-soft/75 font-semibold" :
                        "border-l-transparent",
                    )
                  }
                  href={service.path}
                  key={service.name}
                  onClick={
                    () => {
                      setIsOpen(false);
                    }
                  }
                >
                  <span className={
                    `
                      mt-0.5 shrink-0 font-mono text-xs font-semibold
                      whitespace-nowrap text-brand
                    `
                  }
                  >
                    {service.code}
                  </span>
                  <span className={
                    currentPath === service.path ?
                      "text-sm font-semibold text-ink" :
                      "text-sm text-ink-secondary"
                  }
                  >
                    {service.name}
                  </span>
                </a>
              ))
            }
          </div>
        )
      }
    </li>
  );
};

const DesktopNavigationMenu = ({
  links,
  services,
  ...props
}: DesktopNavigationMenuProps) => {
  const { locale, urlOriginal } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const currentPath = urlOriginal.split(/[?#]/)[0];

  return (
    <NavigationMenu {...props}>
      <NavigationMenuList>
        <NavigationMenuItem className="shrink-0" value="home">
          <NavigationMenuLink asChild href={t("paths:home")}>
            <Link
              aria-label={`${t("navigation:logo.title")} ${t("common:structuredData.owner.name")} – ${t("navigation:logo.label")}`}
              className="group gap-2 py-1 whitespace-nowrap"
              href={t("paths:home")}
              variant="brand-link"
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
              <span className="
                font-heading text-sm font-semibold tracking-[-0.02em] whitespace-nowrap
                transition-colors
                group-hover:text-brand
              "
              >
                {t("common:structuredData.owner.name")}
              </span>
            </Link>
          </NavigationMenuLink>
        </NavigationMenuItem>

        <li className="flex items-center">
          <ul
            className="
              flex items-center gap-3
              xl:gap-6
            "
          >
            <ServicesDropdown key={currentPath} services={services} />

            {
              links.map((link) => {
                const linkPath = link.path.split(/[?#]/)[0];
                const isActive = linkPath === currentPath ||
                  (
                    linkPath === t("paths:guides") &&
                    currentPath.startsWith(`${linkPath}/`)
                  );

                return (
                  <NavigationMenuItem
                    className="flex items-center"
                    key={link.name}
                    value={link.name}
                  >
                    <NavigationMenuLink asChild href={link.path}>
                      <Link
                        aria-current={isActive ? "page" : undefined}
                        className={
                          cn(
                            `
                              inline-flex items-center rounded-sm border px-2.5
                              py-1.5 text-sm whitespace-nowrap transition-colors
                            `,
                            isActive ?
                              `
                                border-brand-border bg-brand-soft/80 font-semibold text-ink
                                hover:text-brand hover:no-underline
                              ` :
                              `
                                border-transparent font-medium text-ink-secondary
                                hover:bg-surface-muted/70 hover:text-brand
                              `,
                          )
                        }
                        href={link.path}
                        variant="navigation-link"
                      >
                        {link.name}
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                );
              })
            }
          </ul>
        </li>

        <li className="shrink-0">
          <Link
            className="whitespace-nowrap"
            href={t("paths:pricingConfigurator")}
            size="sm"
            variant="cta-primary"
          >
            {t("navigation:quote")}
            <ActionArrow />
          </Link>
        </li>
      </NavigationMenuList>
    </NavigationMenu>
  );
};

export { DesktopNavigationMenu };
