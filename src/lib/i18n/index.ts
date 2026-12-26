import i18next from "i18next";
import { readable } from "svelte/store";

export const language = readable(i18next.language, (set) => {
  set(i18next.language);
  i18next.on("languageChanged", set);
  return () => i18next.off("languageChanged", set);
});

export const t = readable(i18next.t, (set) => {
  const refresh = () => set(i18next.t.bind(i18next));
  refresh();
  i18next.on("languageChanged", refresh);
  return () => i18next.off("languageChanged", refresh);
});
