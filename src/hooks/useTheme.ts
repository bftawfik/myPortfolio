import { useCallback, useEffect, useState } from "react";
import { getOrElse, tryCatchOption } from "../fp/option";
import {
  parseThemeMode,
  toggleThemeMode,
  type ThemeMode,
} from "../fp/portfolioDomain";

const STORAGE_KEY = "bftawfik-theme";

const readStoredTheme = (): ThemeMode =>
  getOrElse(
    tryCatchOption(() => parseThemeMode(window.localStorage.getItem(STORAGE_KEY))),
    "dark",
  );

const persistTheme = (theme: ThemeMode): void => {
  tryCatchOption(() => {
    window.localStorage.setItem(STORAGE_KEY, theme);
  });
};

const syncThemeAttribute = (theme: ThemeMode): void => {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", theme === "light" ? "#f4f8fc" : "#07111e");
  }
};

export const useTheme = () => {
  const [theme, setThemeState] = useState<ThemeMode>(readStoredTheme);

  useEffect(() => {
    syncThemeAttribute(theme);
    persistTheme(theme);
  }, [theme]);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState(toggleThemeMode);
  }, []);

  return { theme, setTheme, toggleTheme } as const;
};
