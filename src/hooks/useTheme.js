import { useSyncExternalStore } from "react";

/**
 * Light / dark theme, stored as data-theme on <html>.
 * index.html sets it before first paint (saved choice, else dark), so this
 * module only reads it, changes it, and tells subscribers.
 */
const STORAGE_KEY = "theme";
const THEME_COLOR = { dark: "#08090c", light: "#eceef0" };
const listeners = new Set();

const getTheme = () =>
  document.documentElement.dataset.theme === "light" ? "light" : "dark";

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[theme]);
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Private mode or storage disabled: the choice lasts for this visit only.
  }
  listeners.forEach((listener) => listener());
}

export function useTheme() {
  return useSyncExternalStore(subscribe, getTheme, () => "dark");
}
