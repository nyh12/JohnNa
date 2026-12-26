import type { L, Locale } from "./types";

export const LOCALES: Locale[] = ["ko", "en"];
export const DEFAULT_LOCALE: Locale = "ko";

export const isLocale = (v: string): v is Locale => v === "ko" || v === "en";

/** Korean is served without a prefix, English under /en. */
export function href(locale: Locale, path = "/"): string {
  if (locale === DEFAULT_LOCALE) return path;
  return path === "/" || path.startsWith("/#") || path.startsWith("/?") ? `/${locale}${path.slice(1)}` : `/${locale}${path}`;
}

/** Text in the current language; falls back to Korean when no translation was entered. */
export const tr = (text: L, locale: Locale): string => text[locale] || text.ko || text.en;

export const siteUrl = (): string =>
  (process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) || "http://localhost:3000").replace(/\/$/, "");
