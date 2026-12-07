import { type JSX } from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import {
  getServicePublicPath,
  servicesCatalog,
} from "../../constants/servicesCatalog";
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

  const servicesLinks: NavigationMenuLinkProps[] = servicesCatalog.map(
    service => ({
      code: service.module,
      name: service.name,
      path: getServicePublicPath(service),
    }),
  );

  const navigationMenuLinks: NavigationMenuLinkProps[] = [
    {
      name: t("navigation:work"),
      path: t("paths:projects"),
    },
    {
      name: t("navigation:guides"),
      path: t("paths:guides"),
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
        links={navigationMenuLinks}
        services={servicesLinks}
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
