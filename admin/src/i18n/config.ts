import i18next from "i18next";
import resourcesToBackend from "i18next-resources-to-backend";
import { initReactI18next } from "react-i18next";

const ADMIN_NAMESPACES = [
  "common",
  "auth",
  "inbox",
  "message",
  "configuration",
  "cooperation",
  "errors",
];

let i18nextInitPromise: Promise<void> | undefined;

const initI18next = async () => {
  i18nextInitPromise ??= (async () => {
    await i18next
      .use(resourcesToBackend((
        language: string,
        namespace: string,
      ) => import(`./${language}/${namespace}.json`)))
      .use(initReactI18next)
      .init({
        defaultNS: "common",
        fallbackLng: false,
        interpolation: { escapeValue: false },
        lng: "pl",
        ns: ADMIN_NAMESPACES,
        supportedLngs: ["pl"],
      });
  })();

  await i18nextInitPromise;
};

export { ADMIN_NAMESPACES, initI18next };

export default i18next;
