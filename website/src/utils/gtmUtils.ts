import { getWindow } from "@utils/windowUtils";

import { publicEnv } from "../config/publicEnv";

const googleTagManagerId = publicEnv.googleTagManagerId;

let loaded = false;

const analyticsCookiePrefixes = [
  "_ga",
  "_gat",
  "_gid",
];

const advertisingCookiePrefixes = [
  "_fbp",
  "_fbc",
  "_gac",
  "_gcl",
];

const deleteCookie = (browserWindow: Window, name: string): void => {
  const secure = browserWindow.location.protocol === "https:" ? "; Secure" : "";
  const domains = [
    undefined,
    browserWindow.location.hostname,
    `.${browserWindow.location.hostname}`,
  ];

  for (const domain of domains) {
    const domainPart = domain ? `; domain=${domain}` : "";

    browserWindow.document.cookie =
      `${name}=; Max-Age=0; path=/${domainPart}; SameSite=Lax${secure}`;
  }
};

const clearTrackingCookies = ({
  clearAdvertising,
  clearAnalytics,
}: {
  clearAdvertising: boolean
  clearAnalytics: boolean
}): void => {
  const browserWindow = getWindow();

  if (!browserWindow) {
    return;
  }

  const prefixes = [
    ...(clearAnalytics ? analyticsCookiePrefixes : []),
    ...(clearAdvertising ? advertisingCookiePrefixes : []),
  ];

  for (const cookie of browserWindow.document.cookie.split(";")) {
    const name = cookie.split("=")[0]?.trim();

    if (!name || prefixes.every(prefix => !(name === prefix || name.startsWith(`${prefix}_`)))) {
      continue;
    }

    deleteCookie(
      browserWindow,
      name,
    );
  }
};

const updateGtagConsent = (statistics: boolean): void => {
  const browserWindow = getWindow();

  if (!browserWindow?.gtag) {
    return;
  }

  browserWindow.gtag(
    "consent",
    "update",
    {
      ad_personalization: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      analytics_storage: statistics ? "granted" : "denied",
    },
  );
};

const loadGoogleTagManager = ({
  statistics,
}: {
  statistics: boolean
}): void => {
  const browserWindow = getWindow();

  if (!googleTagManagerId || loaded || !browserWindow) {
    return;
  }

  loaded = true;

  const dataLayer = browserWindow.dataLayer ?? [];
  browserWindow.dataLayer = dataLayer;

  // GTM/gtag silently ignores consent commands pushed as plain arrays; it
  // requires the native Arguments object (`dataLayer.push(arguments)`).
  const pushArguments = function (this: unknown): void {
    // eslint-disable-next-line prefer-rest-params
    dataLayer.push(arguments);
  };
  const gtag: NonNullable<Window["gtag"]> = (
    command,
    action,
    parameters,
  ) => {
    Reflect.apply(
      pushArguments,
      undefined,
      parameters === undefined ?
        [
          command,
          action,
        ] :
        [
          command,
          action,
          parameters,
        ],
    );
  };

  browserWindow.gtag = gtag;

  gtag(
    "consent",
    "default",
    {
      ad_personalization: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      analytics_storage: "denied",
    },
  );
  updateGtagConsent(statistics);

  dataLayer.push({
    "event": "gtm.js",
    "gtm.start": Date.now(),
  });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${googleTagManagerId}`;
  document.head.append(script);
};

const isGtmLoaded = (): boolean => loaded;

const trackEvent = (
  event: string,
  parameters: Record<string, unknown> = {},
): void => {
  const browserWindow = getWindow();

  if (!loaded || !browserWindow) {
    return;
  }

  const dataLayer = browserWindow.dataLayer ?? [];

  browserWindow.dataLayer = dataLayer;
  dataLayer.push({
    event,
    ...parameters,
  });
};

const trackBookCallClick = (placement: string): void => {
  if (!isGtmLoaded()) {
    return;
  }

  trackEvent(
    "book_call_click",
    { placement },
  );
};

export {
  clearTrackingCookies,
  isGtmLoaded,
  loadGoogleTagManager,
  trackBookCallClick,
  trackEvent,
  updateGtagConsent,
};
