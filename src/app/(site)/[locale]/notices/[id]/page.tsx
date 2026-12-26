import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate } from "@/components/site/sections";
import { getDictionary } from "@/content/dictionary";
import { href, isLocale, tr } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { getNotices } from "@/lib/store";

type Props = { params: Promise<{ locale: string; id: string }> };

export const generateStaticParams = async () => (await getNotices()).map((n) => ({ id: n.id }));

async function load({ params }: Props) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const notice = (await getNotices()).find((n) => n.id === id);
  if (!notice) notFound();
  return { locale, notice };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, notice } = await load(props);
  return pageMeta(locale, `/notices/${notice.id}`, tr(notice.title, locale), tr(notice.body, locale));
}

export default async function NoticePage(props: Props) {
  const { locale, notice } = await load(props);
  const t = getDictionary(locale).notices;
  return (
    <article className="wrap section max-w-4xl pt-36 md:pt-48">
      <time dateTime={notice.date} className="text-ash tabular-nums">
        {formatDate(notice.date)}
      </time>
      <h1 className="mt-3 font-display text-3xl leading-snug sm:text-5xl sm:leading-tight">{tr(notice.title, locale)}</h1>
      <div className="mt-10 whitespace-pre-line border-y border-white/12 py-10 text-lg text-white/90">{tr(notice.body, locale)}</div>
      <Link href={href(locale, "/notices")} className="btn btn-line mt-10">
        {t.back}
      </Link>
    </article>
  );
}
