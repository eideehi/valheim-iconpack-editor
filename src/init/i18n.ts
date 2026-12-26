import type { TFunction } from "i18next";
import i18next from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import resourcesToBackend from "i18next-resources-to-backend";

const modules = import.meta.glob(`/src/assets/locales/**/*.json`);

i18next.on("languageChanged", (language) => {
  document.documentElement.lang = language;
});

const promise = i18next
  .use(
    resourcesToBackend((language: string, namespace: string) => {
      return modules[`/src/assets/locales/${language}/${namespace}.json`]();
    })
  )
  .use(LanguageDetector)
  .init({
    debug: __DEV_MODE__,
    fallbackLng: "en",
    ns: ["app"],
    defaultNS: "app",
    interpolation: { escapeValue: false },
    supportedLngs: ["en", "ja"],
    detection: {
      lookupQuerystring: "lang",
      order: ["querystring", "navigator"],
    },
  });

export function i18nInitialization(): Promise<TFunction> {
  return promise;
}
