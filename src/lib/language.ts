import type { Language } from "@/lib/i18n";

export const LANG_PARAM = "lang";
export const LANG_COOKIE = "portfolio_lang";
export const LANG_HEADER = "x-site-lang"; // proxy.ts yazar, sunucu bileşenleri okur

export function toLanguage(value: string | null | undefined): Language | null {
  return value === "tr" || value === "en" ? value : null;
}

/** Cihazın ilk tercihi Türkçe ise tr, diğer hepsi (ve dil bildirmeyen botlar) en */
export function deviceLanguage(acceptLanguage: string | null | undefined): Language {
  return /^\s*tr\b/i.test(acceptLanguage ?? "") ? "tr" : "en";
}
