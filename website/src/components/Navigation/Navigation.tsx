import { type JSX } from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import { DesktopNavigationMenu } from "./DesktopNavigationMenu";
import {
  MobileNavigationMenu,
} from "./MobileNavigationMenu/MobileNavigationMenu";
import { type NavigationMenuLinkProps } from "./NavigationMenu/NavigationMenu";

const Navigation = (): JSX.Element => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );

  const servicesLinks: NavigationMenuLinkProps[] = [
    {
      name: t("navigation:offer"),
      path: t("paths:offer"),
    },
    {
      name: t("navigation:mvpSprint"),
      path: t("paths:mvpSprint"),
    },
    {
      name: t("navigation:audit"),
      path: t("paths:audit"),
    },
    {
      name: t("navigation:mentoring"),
      path: t("paths:mentoring"),
    },
  ];

  const navigationMenuLinks: NavigationMenuLinkProps[] = [
    {
      name: t("navigation:work"),
      path: t("paths:projects"),
    },
    {
      name: t("navigation:guides"),
      path: t("paths:blog"),
    },
    {
      name: t("navigation:aboutMe"),
      path: t("paths:aboutMe"),
    },
    {
      name: t("navigation:contact"),
      path: t("paths:contact"),
    },
  ];

  return (
    <>
      <MobileNavigationMenu
        className={
          `
            block
            md:hidden
          `
        }
        links={
          [
            {
              name: t("navigation:services"),
              path: t("paths:offer"),
            },
            ...navigationMenuLinks,
          ]
        }
      />
      <DesktopNavigationMenu
        className={
          `
            hidden
            md:block
          `
        }
        links={navigationMenuLinks}
        services={servicesLinks}
      />
    </>
  );
};

export { Navigation };
