'use client';
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { dictionary } from "./dictionary";

const LocaleContext = createContext({
  locale: "fr",
  setLocale: () => {},
  t: (key) => key,
});

const STORAGE_KEY = "locale";

export function LocaleProvider({ children }) {
  // Start on "fr" to match the server render; the stored choice is applied after mount.
  const [locale, setLocaleState] = useState("fr");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === "fr" || stored === "en") setLocaleState(stored);
    } catch (e) {
      // localStorage unavailable: stay on fr.
    }
  }, []);

  // Keep <html lang> in sync for screen readers.
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  const setLocale = useCallback((next) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch (e) {
      // ignore: the choice just won't persist
    }
  }, []);

  const t = useCallback(
    (path) => {
      const lookup = (dict) =>
        path.split(".").reduce((cur, part) => (cur == null ? undefined : cur[part]), dict);

      const value = lookup(dictionary[locale]);
      if (value !== undefined) return value;

      // Fall back to French for untranslated keys.
      const fallback = lookup(dictionary.fr);
      return fallback !== undefined ? fallback : path;
    },
    [locale]
  );

  return (
    <LocaleContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}

// Pick the right string from a { fr, en } field; plain values pass through.
export function localize(field, locale) {
  if (field && typeof field === "object" && !Array.isArray(field)) {
    return field[locale] ?? field.fr;
  }
  return field;
}
