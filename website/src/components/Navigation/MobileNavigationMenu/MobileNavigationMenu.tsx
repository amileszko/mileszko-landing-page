import { trackBookCallClick } from "@utils/gtmUtils";
import { AnimatePresence } from "motion/react";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import { ActionArrow } from "../../ActionArrow";
import { ActionLabel } from "../../ActionLabel";
import { Link } from "../../Link";
import {
  NavigationMenu,
  type NavigationMenuLinkProps,
} from "../NavigationMenu/NavigationMenu";
import { NavigationMenuItem } from "../NavigationMenu/NavigationMenuItem";
import { NavigationMenuLink } from "../NavigationMenu/NavigationMenuLink";
import { NavigationMenuList } from "../NavigationMenu/NavigationMenuList";
import {
  AnimatedMobileNavigationMenuViewport,
} from "./AnimatedMobileNavigationMenuViewport";
import { MobileNavigationMenuContent } from "./MobileNavigationMenuContent";
import { MobileNavigationMenuTrigger } from "./MobileNavigationMenuTrigger";

interface MobileNavigationMenuProps extends
  React.ComponentProps<typeof NavigationMenu> {
  links: NavigationMenuLinkProps[]
  services: NavigationMenuLinkProps[]
}

const MobileNavigationMenu = ({
  links,
  services,
  ...props
}: MobileNavigationMenuProps) => {
  const { locale, urlOriginal } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const currentPath = urlOriginal.split(/[?#]/)[0];
  const isServicesActive = currentPath === t("paths:offer") ||
    services.some(service => service.path === currentPath);
  const [
    menuValue,
    setMenuValue,
  ] = useState("");
  const [
    isOpen,
    setIsOpen,
  ] = useState(false);

  const onValueChangeHandler = useCallback(
    (value: string) => {
      setMenuValue(value);
      setIsOpen(value !== "");
    },
    [],
  );

  const onCloseHandler = useCallback(
    () => {
      setMenuValue("");
      setIsOpen(false);
    },
    [],
  );

  return (
    <NavigationMenu
      onValueChange={
        onValueChangeHandler
      }
      orientation="vertical"
      value={menuValue}
      {...props}
    >
      <NavigationMenuList>
        <NavigationMenuItem value="home">
          <NavigationMenuLink asChild href={t("paths:home")}>
            <Link
              aria-label={`${t("navigation:logo.title")} ${t("common:structuredData.owner.name")} – ${t("navigation:logo.label")}`}
              className="group gap-2 py-1"
              href={t("paths:home")}
              onClick={
                () => {
                  onCloseHandler();
                }
              }
              variant="brand-link"
            >
              <span className={
                `
                  rounded-sm border-l-[3px] border-brand-spine bg-cockpit px-2
                  py-1 font-mono text-xs font-semibold tracking-wider
                  text-canvas transition-colors
                  group-hover:border-brand-bright
                `
              }
              >
                {t("navigation:logo.title")}
              </span>
              <span
                className="
                  hidden font-heading text-sm font-semibold tracking-[-0.02em]
                  whitespace-nowrap transition-colors
                  group-hover:text-brand
                  sm:inline
                "
              >
                {t("common:structuredData.owner.name")}
              </span>
            </Link>
          </NavigationMenuLink>
        </NavigationMenuItem>

        <NavigationMenuItem value="menu">
          <div>
            <div className="
              flex items-center gap-2
              [&>span:empty]:absolute
            "
            >
              <Link
                href={t("paths:pricingConfigurator")}
                onClick={onCloseHandler}
                size="sm"
                variant="cta-primary"
              >
                <ActionLabel>{t("navigation:quoteShort")}</ActionLabel>
              </Link>
              <MobileNavigationMenuTrigger />
            </div>
          </div>
          <MobileNavigationMenuContent>
            <div className="flex min-h-0 w-full flex-1 flex-col">
              <ul className="flex w-full flex-1 flex-col overflow-y-auto">
                <li className="border-b border-border py-3">
                  <Link
                    aria-current={isServicesActive ? "page" : undefined}
                    className={
                      isServicesActive ?
                        `
                          flex w-full items-center justify-start rounded-sm
                          border border-brand-border bg-brand-soft/80 px-2.5 py-2
                          text-left text-base font-semibold text-ink
                        ` :
                        `
                          flex w-full items-center justify-start rounded-sm
                          border border-transparent px-2.5 py-2 text-left
                          text-base font-semibold text-ink
                        `
                    }
                    href={t("paths:offer")}
                    onClick={
                      () => {
                        onCloseHandler();
                      }
                    }
                    variant="navigation-link"
                  >
                    {t("navigation:services")}
                  </Link>
                  <ul className="mt-2 flex flex-col gap-1 pl-4">
                    <li className="border-b border-border pb-1">
                      <Link
                        aria-current={currentPath === t("paths:offer") ? "page" : undefined}
                        className={
                          currentPath === t("paths:offer") ?
                            `
                              flex w-full items-start justify-start gap-2
                              rounded-r-sm border-l-2 border-brand bg-brand-soft/75 py-1.5
                              pr-3 pl-2.5 text-left text-sm font-semibold
                              text-ink
                            ` :
                            `
                              flex w-full items-start justify-start gap-2
                              rounded-r-sm border-l-2 border-transparent py-1.5 pr-3
                              pl-2.5 text-left text-sm
                            `
                        }
                        href={t("paths:offer")}
                        onClick={
                          () => {
                            onCloseHandler();
                          }
                        }
                        variant="navigation-link"
                      >
                        {t("navigation:servicesOverview")}
                      </Link>
                    </li>
                    {
                      services.map(service => (
                        <li key={service.name}>
                          <Link
                            aria-current={currentPath === service.path ? "page" : undefined}
                            className={
                              currentPath === service.path ?
                                `
                                  flex w-full items-start justify-start gap-2
                                  rounded-r-sm border-l-2 border-brand bg-brand-soft/75 py-1.5
                                  pr-3 pl-2.5 text-left text-sm font-semibold
                                  text-ink
                                ` :
                                `
                                  flex w-full items-start justify-start gap-2
                                  rounded-r-sm border-l-2 border-transparent py-1.5 pr-3
                                  pl-2.5 text-left text-sm
                                `
                            }
                            href={service.path}
                            onClick={
                              () => {
                                onCloseHandler();
                              }
                            }
                            variant="navigation-link"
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
                                "font-semibold text-ink" :
                                `
                                  text-ink-secondary
                                  group-hover/btn:text-brand
                                `
                            }
                            >
                              {service.name}
                            </span>
                          </Link>
                        </li>
                      ))
                    }
                  </ul>
                </li>

                {
                  links.map((link) => {
                    const linkPath = link.path.split(/[?#]/)[0];
                    const isActive = linkPath === currentPath ||
                      (
                        linkPath === t("paths:guides") &&
                        currentPath.startsWith(`${linkPath}/`)
                      );

                    return (
                      <li
                        className="
                          border-b border-border
                          last:border-b-0
                        "
                        key={link.name}
                      >
                        <Link
                          aria-current={isActive ? "page" : undefined}
                          className={
                            isActive ?
                              `
                                my-1.5 flex w-full items-center justify-start
                                rounded-sm border border-brand-border bg-brand-soft/80 px-2.5
                                py-2 text-left text-base font-semibold text-ink
                              ` :
                              `
                                flex w-full items-center justify-start rounded-sm
                                border border-transparent px-2.5 py-3 text-left
                                text-base font-medium text-ink-secondary
                              `
                          }
                          href={link.path}
                          onClick={
                            () => {
                              onCloseHandler();
                            }
                          }
                          variant="navigation-link"
                        >
                          {link.name}
                        </Link>
                      </li>
                    );
                  })
                }
              </ul>

              <div className="
                mt-auto flex w-full shrink-0 flex-col
                gap-3 border-t border-border pt-4
              "
              >
                <Link
                  className="w-full"
                  href={t("paths:pricingConfigurator")}
                  onClick={
                    () => {
                      onCloseHandler();
                    }
                  }
                  size="lg"
                  variant="cta-primary"
                >
                  {t("navigation:quote")}
                  <ActionArrow />
                </Link>
                <Link
                  className="w-full"
                  href={t("paths:calendar")}
                  onClick={
                    () => {
                      trackBookCallClick("mobile-menu");
                      onCloseHandler();
                    }
                  }
                  rel="noopener noreferrer"
                  size="md"
                  target="_blank"
                  variant="cta-secondary"
                >
                  <ActionLabel addArrow direction="external">
                    {t("navigation:bookCall")}
                  </ActionLabel>
                </Link>
              </div>
            </div>
          </MobileNavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>

      <AnimatePresence>
        {
          isOpen && (
            <AnimatedMobileNavigationMenuViewport
              animate={
                {
                  height: "calc(100dvh - 4rem)",
                  opacity: 1,
                }
              }
              className="bg-canvas"
              exit={
                {
                  height: 0,
                  opacity: 0,
                  transition: {
                    duration: 0.2,
                    ease: "easeIn",
                  },
                }
              }
              initial={
                {
                  height: 0,
                  opacity: 0,
                }
              }
              transition={
                {
                  duration: 0.2,
                  ease: "easeOut",
                }
              }
            />
          )
        }
      </AnimatePresence>
    </NavigationMenu>
  );
};

export { MobileNavigationMenu };
