import { notFound } from "next/navigation";
import { Gallery } from "@/components/site/gallery";
import { InquiryForm } from "@/components/site/inquiry-form";
import { JsonLd } from "@/components/site/json-ld";
import { Reveal } from "@/components/site/motion";
import { About, Benefits, ChannelList, Hero, Notices, Reviews, SectionHead, Services } from "@/components/site/sections";
import { getDictionary } from "@/content/dictionary";
import { getChannels } from "@/lib/channels";
import { href, isLocale, siteUrl, tr } from "@/lib/i18n";
import { getGallery, getNotices, getReviews, getServices, getSettings } from "@/lib/store";
import { submitInquiry } from "./actions";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const [settings, services, gallery, notices, reviews] = await Promise.all([getSettings(), getServices(), getGallery(), getNotices(), getReviews()]);
  const channels = getChannels(settings, locale, t);
  const { contact } = settings;
  const facts = [
    [t.contact.area, tr(contact.area, locale)],
    [t.contact.hours, tr(contact.hours, locale)],
    [t.contact.email, contact.email],
  ].filter(([, v]) => v);

  return (
    <>
      <JsonLd
        data={{
          "@type": "Organization",
          name: tr(settings.brand.name, locale),
          description: tr(settings.brand.description, locale),
          url: siteUrl() + href(locale, "/"),
          areaServed: tr(contact.area, locale),
          ...(contact.phone ? { telephone: contact.phone } : {}),
          ...(contact.email ? { email: contact.email } : {}),
        }}
      />
      <Hero locale={locale} t={t} settings={settings} />
      <About locale={locale} t={t} settings={settings} />
      <Services locale={locale} t={t} services={services} />
      <Benefits locale={locale} t={t} settings={settings} />
      {gallery.length > 0 && (
        <section id="gallery" className="section">
          <div className="wrap">
            <SectionHead title={t.gallery.title} lead={t.gallery.lead} />
            <Gallery items={gallery} locale={locale} t={{ ...t.gallery, close: t.close }} />
            {settings.conceptImages && <p className="mt-5 text-sm text-ash">{t.gallery.concept}</p>}
          </div>
        </section>
      )}
      <Notices locale={locale} t={t} notices={notices} />
      <Reviews t={t} reviews={reviews} />
      <section id="contact" className="section">
        <div className="wrap">
          <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[4fr_7fr]">
            <Reveal className="lg:sticky lg:top-28 lg:self-start">
              <h2 className="display-2">{t.contact.title}</h2>
              <p className="mt-5 max-w-md whitespace-pre-line text-lg text-fog">{t.contact.lead}</p>
              <div className="mt-10">
                <ChannelList channels={channels} t={t} />
              </div>
              <dl className="mt-8 space-y-3">
                {facts.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-3">
                    <dt className="text-ash">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
            <div className="relative bg-char p-5 sm:p-10 lg:p-12">
              <InquiryForm
                action={submitInquiry.bind(null, locale)}
                t={t.form}
                services={services.map((s) => ({ id: s.id, label: locale === "ko" ? `${s.name} (${s.title.ko})` : s.name }))}
                channelNames={{ kakao: t.contact.kakao, telegram: t.contact.telegram, phone: t.contact.phone }}
                pendingText={t.contact.pending}
                retentionMonths={settings.legal.retentionMonths}
                privacyHref={href(locale, "/privacy")}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
