import type { Metadata } from "next";
import { href, siteUrl } from "./i18n";
import { getSettings } from "./store";
import type { Locale } from "./types";
import { tr } from "./i18n";

export async function pageMeta(locale: Locale, path: string, title?: string, description?: string, image?: string): Promise<Metadata> {
  const { seo, brand } = await getSettings();
  const name = tr(brand.name, locale);
  const fullTitle = title ? `${title} | ${name}` : tr(seo.title, locale);
  const desc = (description ?? tr(seo.description, locale)).replace(/\s+/g, " ").slice(0, 160);
  const url = href(locale, path);
  return {
    metadataBase: new URL(siteUrl()),
    title: fullTitle,
    description: desc,
    alternates: { canonical: url, languages: { ko: href("ko", path), en: href("en", path), "x-default": href("ko", path) } },
    openGraph: { type: "website", siteName: name, title: fullTitle, description: desc, url, locale: locale === "ko" ? "ko_KR" : "en_US", images: [image ?? seo.image] },
    twitter: { card: "summary_large_image" },
  };
}
