/** UI language. English is the default; Japanese is fully supported. */
export type Locale = "en" | "ja";

export const LOCALES: readonly Locale[] = ["en", "ja"];
export const DEFAULT_LOCALE: Locale = "en";

/** A string in every supported language. */
export type Localized<T = string> = Record<Locale, T>;

/** Pick the best language from a list such as navigator.languages. */
export function detectLocale(preferred: readonly string[] = []): Locale {
  for (const p of preferred) {
    const base = p.toLowerCase().split("-")[0];
    if ((LOCALES as readonly string[]).includes(base)) return base as Locale;
  }
  return DEFAULT_LOCALE;
}
