import { writable } from "svelte/store";

export type Theme = "dark" | "light";

export const theme = writable<Theme>(initialTheme());

function initialTheme(): Theme {
  try {
    const stored = localStorage.getItem("theme");
    if (stored === "dark" || stored === "light") return stored;
  } catch {
    // Storage can be blocked even when reading preferences.
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

theme.subscribe((value) => {
  document.documentElement.classList.toggle("dark", value === "dark");
  try {
    localStorage.setItem("theme", value);
  } catch {
    // Keep the chosen theme for this session.
  }
});
