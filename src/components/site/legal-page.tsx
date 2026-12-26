import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { legalDocs } from "@/content/legal";
import { isLocale, tr } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/store";

type Props = { params: Promise<{ locale: string }> };

/** Builds the page and metadata exports shared by the three policy routes. */
export function legalPage(key: "privacy" | "terms" | "responsible", path: string) {
  async function load({ params }: Props) {
    const { locale } = await params;
    if (!isLocale(locale)) notFound();
    return { locale, doc: legalDocs(await getSettings(), locale)[key] };
  }
  async function generateMetadata(props: Props): Promise<Metadata> {
    const { locale, doc } = await load(props);
    return pageMeta(locale, path, tr(doc.title, locale), doc.intro);
  }
  async function Page(props: Props) {
    const { locale, doc } = await load(props);
    return (
      <article className="wrap section max-w-4xl pt-36 md:pt-48">
        <h1 className="display-2">{tr(doc.title, locale)}</h1>
        <p className="mt-6 text-lg text-fog">{doc.intro}</p>
        <div className="mt-14 divide-y divide-white/12 border-y border-white/12">
          {doc.sections.map((s) => (
            <section key={s.h} className="grid gap-x-10 gap-y-3 py-8 md:grid-cols-[13rem_1fr]">
              <h2 className="font-semibold text-gold-light">{s.h}</h2>
              <p className="whitespace-pre-line text-white/90">{s.p}</p>
            </section>
          ))}
        </div>
      </article>
    );
  }
  return { Page, generateMetadata };
}
