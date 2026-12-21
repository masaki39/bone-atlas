"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Locale } from "bone-atlas";

interface LocaleState {
  locale: Locale;
  setLocale: (l: Locale) => void;
  /** pick the string for the current language */
  t: (en: string, ja: string) => string;
}

const Ctx = createContext<LocaleState>({ locale: "en", setLocale: () => {}, t: (en) => en });
const KEY = "bone-atlas-locale";

/** English by default; the choice is remembered in localStorage. */
export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, set] = useState<Locale>("en");
  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    const fromUrl = new URLSearchParams(location.search).get("lang");
    const l = fromUrl ?? saved;
    if (l === "en" || l === "ja") set(l);
  }, []);
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  const setLocale = useCallback((l: Locale) => {
    set(l);
    localStorage.setItem(KEY, l);
  }, []);
  const t = useCallback((en: string, ja: string) => (locale === "ja" ? ja : en), [locale]);
  return <Ctx.Provider value={{ locale, setLocale, t }}>{children}</Ctx.Provider>;
}

export const useLocale = () => useContext(Ctx);

export function LocaleSwitch() {
  const { locale, setLocale } = useLocale();
  return (
    <div className="lang">
      <button className={locale === "en" ? "active" : ""} onClick={() => setLocale("en")}>EN</button>
      <button className={locale === "ja" ? "active" : ""} onClick={() => setLocale("ja")}>日本語</button>
    </div>
  );
}

/** A string that follows the current language (for server components). */
export function T({ en, ja }: { en: string; ja: string }) {
  return <>{useLocale().t(en, ja)}</>;
}
