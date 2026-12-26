import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/i18n";

// /admin is left out on purpose: listing it here would advertise it. It sends noindex instead.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${siteUrl()}/sitemap.xml` };
}
