import type { MetadataRoute } from "next";
import { href, siteUrl } from "@/lib/i18n";
import { getNotices, getServices } from "@/lib/store";

export const revalidate = 600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, notices] = await Promise.all([getServices(), getNotices()]);
  const base = siteUrl();
  const paths = ["/", ...services.map((s) => `/services/${s.id}`), "/notices", ...notices.map((n) => `/notices/${n.id}`), "/responsible-gaming", "/privacy", "/terms"];
  return paths.flatMap((p) => {
    const languages = { ko: base + href("ko", p), en: base + href("en", p) };
    return [languages.ko, languages.en].map((url) => ({ url, alternates: { languages } }));
  });
}
