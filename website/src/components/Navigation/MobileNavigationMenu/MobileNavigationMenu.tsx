import { AnimatePresence } from "motion/react";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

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
}

const MobileNavigationMenu = ({
  links,
  ...props
}: MobileNavigationMenuProps) => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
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
              aria-label={`${t("navigation:logo.title")} ${t("common:structuredData.owner.name")} — ${t("navigation:logo.label")}`}
              className="gap-2 py-1"
              href={t("paths:home")}
              onClick={
                () => {
                  onCloseHandler();
                }
              }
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
            </Link>
          </NavigationMenuLink>
        </NavigationMenuItem>

        <NavigationMenuItem value="menu">
          <div className="flex items-center gap-2">
            <Link
              className="px-3 py-1.5 text-xs shadow-none"
              href={t("paths:contactForm")}
              variant="cta-primary"
            >
              {t("navigation:quoteShort")}
            </Link>
            <MobileNavigationMenuTrigger />
          </div>
          <MobileNavigationMenuContent>
            <ul className="flex w-full flex-col items-start gap-2">
              {
                links.map(link => (
                  <NavigationMenuItem key={link.name} value={link.name}>
                    <NavigationMenuLink
                      asChild
                      href={link.path}
                      onClick={
                        () => {
                          onCloseHandler();
                        }
                      }
                    >
                      <Link
                        className="py-2 text-base font-medium"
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
          </MobileNavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>

      <AnimatePresence>
        {
          isOpen && (
            <AnimatedMobileNavigationMenuViewport
              animate={
                {
                  height: "100dvh",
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
