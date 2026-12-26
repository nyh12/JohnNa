import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import "../../fonts.css";
import "../../globals.css";
import { marcellus } from "@/lib/fonts";
import { Header } from "@/components/site/header";
import { MotionProvider } from "@/components/site/motion";
import { Footer, MobileBar } from "@/components/site/sections";
import { getDictionary } from "@/content/dictionary";
import { getChannels } from "@/lib/channels";
import { LOCALES, isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/store";

// Pages are static. Saving in the admin refreshes them at once; this is only a safety net.
export const revalidate = 600;
export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }));

export const viewport: Viewport = { themeColor: "#101010", colorScheme: "dark", viewportFit: "cover" };

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? pageMeta(locale, "/") : {};
}

export default async function SiteLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const settings = await getSettings();
  const t = getDictionary(locale);
  const channels = getChannels(settings, locale, t);
  return (
    <html lang={locale} className={marcellus.variable} data-scroll-behavior="smooth">
      <body>
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <MotionProvider>
          <Header locale={locale} wordmark={settings.brand.wordmark} t={t} />
          <main id="main">{children}</main>
          <Footer locale={locale} t={t} settings={settings} channels={channels} />
          <MobileBar channels={channels} />
        </MotionProvider>
      </body>
    </html>
  );
}
