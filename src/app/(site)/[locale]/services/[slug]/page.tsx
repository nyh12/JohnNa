import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/site/json-ld";
import { Reveal } from "@/components/site/motion";
import { ServiceCard } from "@/components/site/sections";
import { getDictionary } from "@/content/dictionary";
import { href, isLocale, siteUrl, tr } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { getServices, getSettings } from "@/lib/store";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const generateStaticParams = async () => (await getServices()).map((s) => ({ slug: s.id }));

async function load({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const services = await getServices();
  const i = services.findIndex((s) => s.id === slug);
  if (i < 0) notFound();
  // The following services, wrapping round, so each page suggests different ones.
  const others = [...services.slice(i + 1), ...services.slice(0, i)].slice(0, 3);
  return { locale, service: services[i], others };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, service: s } = await load(props);
  return pageMeta(locale, `/services/${s.id}`, locale === "ko" ? s.title.ko : s.name, tr(s.summary, locale), s.image);
}

export default async function ServicePage(props: Props) {
  const { locale, service: s, others } = await load(props);
  const settings = await getSettings();
  const t = getDictionary(locale);
  const inquire = href(locale, `/?service=${s.id}#contact`);
  const features = s.features[locale].length ? s.features[locale] : s.features.ko;
  return (
    <article>
      <JsonLd
        data={{
          "@type": "Service",
          name: s.name,
          description: tr(s.summary, locale),
          url: siteUrl() + href(locale, `/services/${s.id}`),
          areaServed: tr(settings.contact.area, locale),
          provider: { "@type": "Organization", name: tr(settings.brand.name, locale), url: siteUrl() },
        }}
      />
      <header className="relative isolate flex min-h-[78svh] items-end overflow-hidden">
        <Image src={s.image} alt="" fill preload fetchPriority="high" sizes="100vw" className="hero-drift -z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/50 to-ink/30" />
        <div className="wrap pb-14 pt-36 md:pb-20">
          <h1 className="hero-in">
            <span className="display-1 block max-w-[14ch]">{s.name}</span>
            {locale === "ko" && <span className="mt-4 block text-xl font-semibold text-gold-light">{s.title.ko}</span>}
          </h1>
          <p className="hero-in mt-4 max-w-xl text-lg text-white/85 [animation-delay:150ms]">{tr(s.summary, locale)}</p>
        </div>
      </header>

      <div className="wrap section grid gap-x-20 gap-y-14 lg:grid-cols-[7fr_5fr]">
        <Reveal className="max-w-2xl space-y-6 text-lg text-white/90">
          {tr(s.description, locale)
            .split(/\n{2,}/)
            .map((p) => (
              <p key={p}>{p}</p>
            ))}
          <div className="flex flex-col gap-3 pt-6 sm:flex-row">
            <Link href={inquire} className="btn btn-gold">
              {t.services.inquireThis}
            </Link>
            <Link href={href(locale, "/#services")} className="btn btn-line">
              {t.services.back}
            </Link>
          </div>
        </Reveal>
        <div className="space-y-12">
          {features.length > 0 && (
            <Reveal>
              <h2 className="display-3">{t.services.included}</h2>
              <ul className="mt-5 divide-y divide-white/12 border-y border-white/12">
                {features.map((f) => (
                  <li key={f} className="py-4">
                    {f}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
          {tr(s.notice, locale) && (
            <Reveal className="border border-gold/45 p-6 sm:p-8">
              <h2 className="font-semibold text-gold-light">{t.services.conditions}</h2>
              <p className="mt-3 whitespace-pre-line text-fog">{tr(s.notice, locale)}</p>
            </Reveal>
          )}
        </div>
      </div>

      {others.length > 0 && (
        <section className="section bg-char">
          <div className="wrap">
            <h2 className="display-2 mb-12">{t.services.others}</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((o, i) => (
                <li key={o.id} className={i === 2 ? "sm:max-lg:hidden" : ""}>
                  <ServiceCard service={o} locale={locale} t={t} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </article>
  );
}
