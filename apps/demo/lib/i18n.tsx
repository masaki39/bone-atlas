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

const isLocale = (l: string | null): l is Locale => l === "en" || l === "ja";

/** サードパーティの iframe では localStorage に触れるだけで例外になることがある。 */
function stored(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/** English by default; the choice is remembered in localStorage and in the URL (`lang`). */
export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, set] = useState<Locale>("en");
  useEffect(() => {
    const fromUrl = () => new URLSearchParams(location.search).get("lang");
    const l = [fromUrl(), stored()].find(isLocale);
    if (l) set(l);
    const onPop = () => {
      const u = fromUrl();
      if (isLocale(u)) set(u);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  const setLocale = useCallback((l: Locale) => {
    set(l);
    try {
      localStorage.setItem(KEY, l);
    } catch {
      /* 保存できなくても表示は切り替わる */
    }
    const url = new URL(location.href);
    url.searchParams.set("lang", l);
    window.history.replaceState(null, "", url);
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

/** T と同じ。`…` で囲んだ所をコードの書体にする */
export function Rich({ en, ja }: { en: string; ja: string }) {
  return <>{useLocale().t(en, ja).split("`").map((x, i) => (i % 2 ? <code key={i}>{x}</code> : x))}</>;
}

/** A string that follows the current language (for server components). */
export function T({ en, ja }: { en: string; ja: string }) {
  return <>{useLocale().t(en, ja)}</>;
}
