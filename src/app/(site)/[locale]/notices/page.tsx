import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NoticeList } from "@/components/site/sections";
import { getDictionary } from "@/content/dictionary";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { getNotices } from "@/lib/store";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale).notices;
  return pageMeta(locale, "/notices", locale === "ko" ? "공지사항" : t.title, t.lead);
}

export default async function NoticesPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  return (
    <div className="wrap section pt-36 md:pt-48">
      <h1 className="display-2">{t.notices.title}</h1>
      <p className="mb-12 mt-4 text-lg text-fog">{t.notices.lead}</p>
      <NoticeList locale={locale} t={t} notices={await getNotices()} />
    </div>
  );
}
