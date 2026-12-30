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
  "referralSource",
  "errors",
];

const translationResources = import.meta.glob(
  "./*/*.json",
  { import: "default" },
) as Partial<Record<string, () => Promise<Record<string, unknown>>>>;

const loadTranslationResource = (
  language: string,
  namespace: string,
): Promise<Record<string, unknown>> => {
  const loader = translationResources[`./${language}/${namespace}.json`];

  if (!loader) {
    throw new Error(
      `Missing translation resource: ${language}/${namespace}.json`,
    );
  }

  return loader();
};

let i18nextInitPromise: Promise<void> | undefined;

const initI18next = async () => {
  i18nextInitPromise ??= (async () => {
    await i18next
      .use(resourcesToBackend(loadTranslationResource))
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
