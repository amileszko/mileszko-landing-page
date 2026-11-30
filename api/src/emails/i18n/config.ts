import i18next from "i18next";
import { initReactI18next } from "react-i18next";

import pl from "./pl.json";

await i18next
  .use(initReactI18next)
  .init({
    fallbackLng: "pl",
    interpolation: { escapeValue: false },
    lng: "pl",
    resources: {
      pl: { translation: pl },
    },
    supportedLngs: ["pl"],
  });

const emailI18n = i18next;

export { emailI18n };
