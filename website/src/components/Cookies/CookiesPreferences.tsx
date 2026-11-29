import { animationVariants } from "@utils/animationUtils";
import {
  clearTrackingCookies,
  isGtmLoaded,
  loadGoogleTagManager,
  updateGtagConsent,
} from "@utils/gtmUtils";
import { getWindow } from "@utils/windowUtils";
import { AnimatePresence, motion } from "motion/react";
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
} from "react";
import { useCookies } from "react-cookie";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import {
  CONSENT_COOKIE_MAX_AGE,
  CONSENT_COOKIE_NAME,
  type ConsentCategoryId,
  createCookieConsent,
  hasStatisticsConsent,
  parseCookieConsent,
} from "../../constants/consent";
import { Button } from "../Button/Button";
import { useDialog } from "../Dialog/DialogProvider";
import { type CookiesCategory } from "./CookiesCategories";
import { CookiesDialog } from "./CookiesDialog/CookiesDialog";

interface CookiesPreferencesContextType {
  hideCookiesDialog: () => void
  isOpen: boolean
  openCookiesDialog: () => void
}

const CookiesPreferencesContext =
  createContext<CookiesPreferencesContextType | undefined>(undefined);

const useCookiesPreferences = () => {
  const context = use(CookiesPreferencesContext);

  if (!context) {
    throw new Error("useCookiesPreferences must be used within a CookiesPreferencesProvider");
  }

  return context;
};

const hasUnsavedContactForm = (): boolean => {
  const browserWindow = getWindow();

  if (!browserWindow) {
    return false;
  }

  const form = browserWindow.document.querySelector("form");

  if (!form) {
    return false;
  }

  for (const element of form.querySelectorAll("input, textarea, select")) {
    if (element instanceof HTMLInputElement && element.type === "file") {
      if (element.files?.length) {
        return true;
      }

      continue;
    }

    if (
      "value" in element &&
      String(element.value)
        .trim()
    ) {
      return true;
    }
  }

  return false;
};

const CookiesPreferences = ({ children }: { children: React.ReactNode }) => {
  const [
    cookies,
    setCookie,
  ] = useCookies<
    "cookieConsent",
    { cookieConsent?: unknown }
  >([CONSENT_COOKIE_NAME]);
  const {
    locale,
    urlPathname,
  } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const {
    hide,
    isOpen,
    show,
  } = useDialog();

  const consent = useMemo(
    () => parseCookieConsent(cookies.cookieConsent),
    [cookies.cookieConsent],
  );

  const isPolicyPath = useCallback(
    (pathname: string) => {
      const normalizedPathname = pathname.replace(
        /\/$/,
        "",
      );

      return normalizedPathname === t("paths:privacyPolicy") ||
        normalizedPathname === t("paths:cookiesPolicy");
    },
    [t],
  );
  const cookiesCategories: CookiesCategory[] = useMemo(
    () => [
      {
        description: t("cookies:categories.necessary.description"),
        id: "necessary",
        name: t("cookies:categories.necessary.name"),
        providers: [
          {
            cookies: [
              {
                description: t("cookies:providers.mileszko.cookies.cookieConsent.description"),
                duration: t("cookies:providers.mileszko.cookies.cookieConsent.duration"),
                name: t("cookies:providers.mileszko.cookies.cookieConsent.name"),
                type: t("cookies:providers.mileszko.cookies.cookieConsent.type"),
              },
            ],
            provider: {
              name: t("cookies:providers.mileszko.name"),
              url: t("cookies:providers.mileszko.url"),
            },
          },
        ],
        required: true,
      },
      {
        description: t("cookies:categories.statistics.description"),
        id: "statistics",
        name: t("cookies:categories.statistics.name"),
        providers: [
          {
            cookies: [
              {
                description: t("cookies:providers.googleAnalytics.cookies.ga.description"),
                duration: t("cookies:providers.googleAnalytics.cookies.ga.duration"),
                name: t("cookies:providers.googleAnalytics.cookies.ga.name"),
                type: t("cookies:providers.googleAnalytics.cookies.ga.type"),
              },
              {
                description: t("cookies:providers.googleAnalytics.cookies.gaContainer.description"),
                duration: t("cookies:providers.googleAnalytics.cookies.gaContainer.duration"),
                name: t("cookies:providers.googleAnalytics.cookies.gaContainer.name"),
                type: t("cookies:providers.googleAnalytics.cookies.gaContainer.type"),
              },
              {
                description: t("cookies:providers.googleAnalytics.cookies.gtm.description"),
                duration: t("cookies:providers.googleAnalytics.cookies.gtm.duration"),
                name: t("cookies:providers.googleAnalytics.cookies.gtm.name"),
                type: t("cookies:providers.googleAnalytics.cookies.gtm.type"),
              },
            ],
            provider: {
              name: t("cookies:providers.googleAnalytics.name"),
              url: t("cookies:providers.googleAnalytics.url"),
            },
          },
        ],
        required: false,
      },
    ],
    [t],
  );

  const hideCookiesDialog = useCallback(
    () => {
      hide();
    },
    [hide],
  );

  const saveConsent = useCallback(
    (acceptedCategoryIds: ConsentCategoryId[]) => {
      const statistics = acceptedCategoryIds.includes("statistics");
      const previousStatistics = hasStatisticsConsent(consent);
      const wasGtmLoaded = isGtmLoaded();

      setCookie(
        CONSENT_COOKIE_NAME,
        createCookieConsent(statistics),
        {
          maxAge: CONSENT_COOKIE_MAX_AGE,
          path: "/",
          sameSite: "lax",
          secure: true,
        },
      );

      if (statistics) {
        if (wasGtmLoaded) {
          updateGtagConsent(true);
        }
        else {
          loadGoogleTagManager({ statistics: true });
        }
      }
      else {
        updateGtagConsent(false);
      }

      clearTrackingCookies({
        clearAdvertising: true,
        clearAnalytics: !statistics,
      });

      hideCookiesDialog();

      const isContactPage = urlPathname.replace(
        /\/$/,
        "",
      ) === t("paths:contact");

      if (
        previousStatistics &&
        !statistics &&
        wasGtmLoaded &&
        !(isContactPage && hasUnsavedContactForm())
      ) {
        getWindow()?.location.reload();
      }
    },
    [
      consent,
      hideCookiesDialog,
      setCookie,
      t,
      urlPathname,
    ],
  );

  const openCookiesDialog = useCallback(
    () => {
      const acceptedCategoryIds: ConsentCategoryId[] =
        consent?.categories.statistics ?
          [
            "necessary",
            "statistics",
          ] :
          ["necessary"];

      show(
        CookiesDialog,
        {
          acceptedCategoryIds,
          cookiesCategories,
          onPolicyLinkClick: hideCookiesDialog,
          onSaveConsent: saveConsent,
        },
      );
    },
    [
      consent,
      cookiesCategories,
      hideCookiesDialog,
      saveConsent,
      show,
    ],
  );

  useEffect(
    () => {
      if (consent) {
        const statistics = consent.categories.statistics;

        if (statistics) {
          if (isGtmLoaded()) {
            updateGtagConsent(true);
          }
          else {
            loadGoogleTagManager({ statistics: true });
          }
        }
        else {
          updateGtagConsent(false);
        }

        clearTrackingCookies({
          clearAdvertising: true,
          clearAnalytics: !statistics,
        });

        return;
      }

      clearTrackingCookies({
        clearAdvertising: true,
        clearAnalytics: true,
      });

      const currentPathname = getWindow()?.location.pathname ?? urlPathname;

      if (!isPolicyPath(currentPathname)) {
        openCookiesDialog();
      }
    },
    [
      consent,
      isPolicyPath,
      openCookiesDialog,
      urlPathname,
    ],
  );

  const contextValue = useMemo(
    () => ({
      hideCookiesDialog,
      isOpen,
      openCookiesDialog,
    }),
    [
      hideCookiesDialog,
      isOpen,
      openCookiesDialog,
    ],
  );

  return (
    <CookiesPreferencesContext value={contextValue}>
      {children}
      <AnimatePresence initial={false}>
        {
          !isOpen && (
            <motion.div
              animate="end"
              className="fixed bottom-6 left-6"
              exit="start"
              initial="start"
              transition={
                {
                  duration: 0.2,
                  ease: "easeInOut",
                }
              }
              variants={animationVariants.showUp}
            >
              <Button
                aria-label={t("cookies:buttonLabel")}
                className="size-14 rounded-full p-0"
                onClick={openCookiesDialog}
                variant="cta-secondary"
              >
                🍪
              </Button>
            </motion.div>
          )
        }
      </AnimatePresence>
    </CookiesPreferencesContext>
  );
};

export { CookiesPreferences, useCookiesPreferences };
