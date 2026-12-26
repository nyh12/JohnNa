import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Dictionary } from "@/content/dictionary";
import type { Channel } from "@/lib/channels";
import { href, tr } from "@/lib/i18n";
import type { Locale, Notice, Review, Service, SiteSettings } from "@/lib/types";
import { ChannelIcon, NextIcon, StarIcon, benefitIcons } from "./icons";
import { Reveal } from "./motion";
import { SectionLink } from "./section-link";

type Base = { locale: Locale; t: Dictionary };

export function SectionHead({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) {
  return (
    <Reveal className="mb-12 grid items-end gap-x-12 gap-y-5 md:mb-16 md:grid-cols-2">
      <h2 className="display-2">{title}</h2>
      {lead && <p className="max-w-md whitespace-pre-line text-lg text-fog md:justify-self-end">{lead}</p>}
      {children}
    </Reveal>
  );
}

export function Hero({ locale, t, settings }: Base & { settings: SiteSettings }) {
  const { hero } = settings;
  return (
    <section id="home" className="relative isolate flex min-h-svh items-end overflow-hidden">
      <Image
        src={hero.image}
        alt=""
        fill
        preload
        fetchPriority="high"
        sizes="100vw"
        className="hero-drift -z-20 object-cover object-[66%_50%] lg:object-center"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/55 to-ink/20 lg:bg-linear-to-r lg:from-ink/85 lg:via-ink/35 lg:to-transparent" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-linear-to-t from-ink to-transparent" />
      <div className="wrap pb-28 pt-32 md:pb-24 lg:pb-28">
        <h1 className="hero-in display-1 max-w-[11ch] sm:max-w-[12ch]">{hero.title}</h1>
        <p className="hero-in mt-6 font-display text-xl text-gold-light sm:text-2xl [animation-delay:150ms]">{hero.line}</p>
        <p className="hero-in mt-4 max-w-lg text-pretty text-white/85 sm:whitespace-pre-line sm:text-lg [animation-delay:250ms]">{tr(hero.body, locale)}</p>
        <div className="hero-in mt-9 flex flex-col gap-3 sm:flex-row [animation-delay:350ms]">
          <SectionLink href={href(locale, "/#contact")} className="btn btn-gold">
            {t.consult}
          </SectionLink>
          <SectionLink href={href(locale, "/#services")} className="btn btn-line">
            {t.explore}
          </SectionLink>
        </div>
      </div>
    </section>
  );
}

export function About({ locale, t, settings }: Base & { settings: SiteSettings }) {
  const { about } = settings;
  const team = about.team.filter((m) => tr(m.role, locale));
  return (
    <section id="about" className="section">
      <div className="wrap grid gap-x-20 gap-y-14 lg:grid-cols-[5fr_7fr]">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <div className="arch relative mx-auto aspect-[4/5] max-w-md lg:max-w-none">
            <Image src={about.image} alt={t.about.imageAlt} fill sizes="(min-width: 1024px) 40vw, 90vw" className="object-cover object-[27%_50%]" />
          </div>
        </Reveal>
        <div>
          <Reveal>
            <p className="font-display text-xl text-gold">{t.about.title}</p>
            <h2 className="mt-4 whitespace-pre-line font-display text-[clamp(1.9rem,4.3vw,3.6rem)] leading-[1.25] text-wrap">{tr(about.heading, locale)}</h2>
            <div className="mt-9 max-w-xl space-y-5 text-lg text-fog">
              {tr(about.body, locale)
                .split(/\n{2,}/)
                .map((p) => (
                  <p key={p}>{p}</p>
                ))}
            </div>
          </Reveal>

          <Reveal className="mt-16">
            <blockquote className="display-3 whitespace-pre-line text-gold-light">{tr(about.philosophy, locale)}</blockquote>
          </Reveal>

          <Reveal className="mt-20">
            <h3 className="display-3">{t.about.stepsTitle}</h3>
            <ol className="mt-7 grid gap-x-12 gap-y-9 sm:grid-cols-2">
              {about.steps.map((s, i) => (
                <li key={i} className="flex gap-5">
                  <span aria-hidden="true" className="w-4 flex-none font-display text-3xl leading-none text-gold">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-semibold">{tr(s.title, locale)}</p>
                    <p className="mt-1.5 text-fog">{tr(s.body, locale)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>

          {team.length > 0 && (
            <Reveal className="mt-20">
              <h3 className="display-3">{t.about.teamTitle}</h3>
              <ul className="mt-6 divide-y divide-white/12 border-y border-white/12">
                {team.map((m, i) => {
                  const name = tr(m.name, locale);
                  return (
                    <li key={i} className="flex items-center gap-6 py-6">
                      {m.image && (
                        <span className="arch relative block h-24 w-20 flex-none">
                          <Image src={m.image} alt={name || tr(m.role, locale)} fill sizes="80px" className="object-cover" />
                        </span>
                      )}
                      <div className="grid flex-1 gap-x-8 gap-y-1 sm:grid-cols-[11rem_1fr]">
                        <p className="font-semibold">
                          {name || tr(m.role, locale)}
                          {name && <span className="block text-sm font-normal text-gold">{tr(m.role, locale)}</span>}
                        </p>
                        <p className="text-fog">{tr(m.body, locale)}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}

/** First and last cards of each group of seven are wide, which closes a three-column grid exactly. */
const isWide = (i: number, total: number) => i % 7 === 0 || i % 7 === 6 || (total % 7 === 2 && i === total - 1);

export function ServiceCard({ service: s, locale, t, wide = false }: Base & { service: Service; wide?: boolean }) {
  return (
    <article className="group relative isolate flex h-full min-h-[30rem] flex-col justify-end overflow-hidden bg-ink p-6 sm:p-8 lg:min-h-[34rem]">
      <div className={`absolute inset-x-0 top-0 -z-20 overflow-hidden ${wide ? "h-[88%]" : "h-[66%]"}`}>
        <Image
          src={s.image}
          alt=""
          fill
          sizes={wide ? "(min-width: 1024px) 66vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
          className="object-cover transition-transform duration-1000 ease-calm group-hover:scale-105"
        />
      </div>
      <div className={`absolute inset-0 -z-10 bg-linear-to-t from-ink ${wide ? "from-22% via-ink/65 via-42% to-65%" : "from-34% via-ink/80 via-48% to-66%"} to-transparent`} />
      <h3 className="font-display text-[1.7rem] uppercase leading-tight text-white sm:text-3xl">{s.name}</h3>
      {locale === "ko" && <p className="mt-1.5 font-semibold text-gold-light">{s.title.ko}</p>}
      <p className="mt-2.5 max-w-md text-white/85">{tr(s.summary, locale)}</p>
      <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-2">
        <SectionLink href={href(locale, `/?service=${s.id}#contact`)} aria-label={`${s.name} ${t.services.inquire}`} className="btn btn-line min-h-11 px-6 text-sm hover:bg-gold hover:text-ink">
          {t.services.inquire}
        </SectionLink>
        <Link href={href(locale, `/services/${s.id}`)} aria-label={`${s.name} ${t.services.details}`} className="link-line flex min-h-11 items-center text-sm font-semibold">
          {t.services.details}
        </Link>
      </div>
    </article>
  );
}

export function Services({ locale, t, services }: Base & { services: Service[] }) {
  return (
    <section id="services" className="section bg-char">
      <div className="wrap">
        <SectionHead title={t.services.title} lead={t.services.lead} />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => {
            const wide = isWide(i, services.length);
            return (
              <li key={s.id} className={`${wide ? "lg:col-span-2" : ""} ${i === 0 ? "sm:max-lg:col-span-2" : ""}`}>
                <Reveal className="h-full">
                  <ServiceCard service={s} locale={locale} t={t} wide={wide} />
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function Benefits({ locale, t, settings }: Base & { settings: SiteSettings }) {
  return (
    <section id="benefits" className="relative isolate overflow-hidden">
      <div className="relative h-[56vw] max-h-[34rem] w-full lg:absolute lg:inset-x-0 lg:top-0 lg:-z-10 lg:h-[46rem] lg:max-h-none">
        <Image src={settings.benefits.image} alt={t.benefits.imageAlt} fill sizes="100vw" className="object-cover object-[50%_75%]" />
        <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/15 to-ink/40 lg:from-ink lg:from-5% lg:via-ink/25 lg:to-ink/50" />
      </div>
      <div className="wrap pb-[clamp(5rem,11vw,9.5rem)] pt-10 lg:pt-[37rem]">
        <SectionHead title={t.benefits.title} lead={t.benefits.lead} />
        <ul className="grid gap-x-10 gap-y-11 sm:grid-cols-2 lg:grid-cols-4">
          {settings.benefits.items.map((b, i) => (
            <li key={i}>
              <Reveal delay={i * 0.08}>
                <span className="text-gold">{benefitIcons[i % benefitIcons.length]}</span>
                <h3 className="mt-5 font-display text-xl uppercase leading-snug">{b.name}</h3>
                <p className="mt-3 text-fog">{tr(b.body, locale)}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export const formatDate = (iso: string) => iso.replaceAll("-", ".");

export function NoticeList({ locale, t, notices }: Base & { notices: Notice[] }) {
  if (!notices.length) return <p className="border-y border-white/12 py-12 text-fog">{t.notices.empty}</p>;
  return (
    <ul className="divide-y divide-white/12 border-y border-white/12">
      {notices.map((n) => (
        <li key={n.id}>
          <Link href={href(locale, `/notices/${n.id}`)} className="group grid gap-x-10 gap-y-2 py-7 md:grid-cols-[8rem_1fr_auto] md:items-baseline">
            <time dateTime={n.date} className="text-ash tabular-nums">
              {formatDate(n.date)}
            </time>
            <span className="min-w-0">
              <span className="text-lg font-semibold transition-colors group-hover:text-gold-light sm:text-xl">
                {n.pinned && <span className="mr-2.5 text-gold">{t.notices.pinned}</span>}
                {tr(n.title, locale)}
              </span>
              <span className="mt-2 line-clamp-2 text-fog">{tr(n.body, locale)}</span>
            </span>
            <span className="flex items-center gap-1 text-sm font-semibold text-gold">
              {t.notices.more}
              <span className="transition-transform duration-300 group-hover:translate-x-1 [&_svg]:size-4">
                <NextIcon />
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Notices({ locale, t, notices }: Base & { notices: Notice[] }) {
  return (
    <section id="notices" className="section">
      <div className="wrap">
        <SectionHead title={t.notices.title} lead={t.notices.lead} />
        <Reveal>
          <NoticeList locale={locale} t={t} notices={notices.slice(0, 4)} />
          <Link href={href(locale, "/notices")} className="link-line mt-8 inline-flex min-h-11 items-center font-semibold">
            {t.notices.all}
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

export function Reviews({ t, reviews }: { t: Dictionary; reviews: Review[] }) {
  return (
    <section id="reviews" className="section bg-char">
      <div className="wrap">
        <SectionHead title={t.reviews.title} lead={t.reviews.lead} />
        <Reveal>
          {reviews.length ? (
            <ul className="-mx-[clamp(1.25rem,4vw,3rem)] flex snap-x snap-mandatory gap-4 overflow-x-auto px-[clamp(1.25rem,4vw,3rem)] pb-4 [scroll-padding-inline:clamp(1.25rem,4vw,3rem)]">
              {reviews.map((r) => (
                <li key={r.id} className="flex w-[min(84vw,25rem)] flex-none snap-start flex-col bg-ink p-7 sm:p-9">
                  <p role="img" aria-label={t.reviews.rating.replace("{n}", String(r.rating))} className="flex gap-1 text-gold">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <StarIcon key={n} on={n <= r.rating} />
                    ))}
                  </p>
                  <p className="mt-6 flex-1 whitespace-pre-line">{r.body}</p>
                  <p className="mt-8 flex justify-between gap-4 text-sm text-fog">
                    <span className="font-semibold text-white">{r.nickname}</span>
                    <time dateTime={r.date}>{formatDate(r.date)}</time>
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="border-y border-white/12 py-14">
              <p className="display-3">{t.reviews.empty}</p>
              <p className="mt-3 text-fog">{t.reviews.emptyBody}</p>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}

/** Opens the channel itself, or the inquiry form while the channel is not set up. */
function ChannelLink({ channel: c, ...props }: { channel: Channel; className: string; children: ReactNode; "aria-label"?: string }) {
  if (!c.ready) return <SectionLink href={c.href} {...props} />;
  return <a href={c.href} {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...props} />;
}

export function ChannelList({ channels, t }: { channels: Channel[]; t: Dictionary }) {
  return (
    <ul className="divide-y divide-white/12 border-y border-white/12">
      {channels.map((c) => (
        <li key={c.key}>
          <ChannelLink
            channel={c}
            className="group flex min-h-16 items-center gap-4 py-3 transition-colors hover:text-gold-light"
          >
            <span className="text-gold">
              <ChannelIcon channel={c.key} />
            </span>
            <span className="font-semibold">{c.label}</span>
            {!c.ready && <span className="ml-auto text-right text-sm text-ash">{t.contact.viaForm}</span>}
          </ChannelLink>
        </li>
      ))}
    </ul>
  );
}

export function MobileBar({ channels }: { channels: Channel[] }) {
  return (
    <nav aria-label="Quick contact" className="fixed inset-x-0 bottom-0 z-30 border-t border-gold/40 bg-ink pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="grid grid-cols-3 divide-x divide-white/12">
        {channels.map((c) => (
          <li key={c.key}>
            <ChannelLink
              channel={c}
              aria-label={c.label}
              className="flex h-16 flex-col items-center justify-center gap-1 text-[0.6875rem] font-semibold tracking-wide active:bg-char [&_svg]:text-gold"
            >
              <ChannelIcon channel={c.key} />
              {c.short}
            </ChannelLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer({ locale, t, settings, channels }: Base & { settings: SiteSettings; channels: Channel[] }) {
  const { brand, contact, legal } = settings;
  const address = tr(contact.address, locale);
  const heading = "mb-4 text-sm font-semibold text-gold";
  const item = "inline-flex min-h-9 items-center text-fog transition-colors hover:text-white";
  return (
    <footer className="border-t border-white/12 pb-28 pt-16 md:pb-14">
      <div className="wrap">
        <div className="flex flex-col gap-6 border-b border-white/12 pb-12 sm:flex-row sm:items-center">
          <p className="flex size-14 flex-none items-center justify-center rounded-full border border-gold font-display text-lg text-gold-light">{t.responsible.age}</p>
          <p className="max-w-3xl text-fog">{t.responsible.short}</p>
          <Link href={href(locale, "/responsible-gaming")} className="link-line flex min-h-11 flex-none items-center font-semibold sm:ml-auto">
            {t.responsible.link}
          </Link>
        </div>
        <div className="grid gap-10 pt-12 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <p className="font-display text-xl tracking-[0.14em]">{brand.wordmark}</p>
            <p className="mt-4 max-w-sm text-fog">{tr(brand.description, locale)}</p>
          </div>
          <div>
            <p className={heading}>{t.footer.area}</p>
            <p className="text-fog">{tr(contact.area, locale)}</p>
            {address && <p className="mt-2 whitespace-pre-line text-fog">{address}</p>}
          </div>
          <div>
            <p className={heading}>{t.footer.consult}</p>
            <ul>
              {channels.map((c) => (
                <li key={c.key}>
                  <ChannelLink channel={c} className={item}>
                    {c.label}
                    {c.key === "phone" && c.ready && <span className="ml-2">{contact.phone}</span>}
                  </ChannelLink>
                </li>
              ))}
              {contact.email && (
                <li>
                  <a href={`mailto:${contact.email}`} className={item}>
                    {contact.email}
                  </a>
                </li>
              )}
            </ul>
          </div>
          <div>
            <p className={heading}>{t.footer.legal}</p>
            <ul>
              <li>
                <Link href={href(locale, "/privacy")} className={`${item} font-semibold text-white`}>
                  {t.footer.privacy}
                </Link>
              </li>
              <li>
                <Link href={href(locale, "/terms")} className={item}>
                  {t.footer.terms}
                </Link>
              </li>
              <li>
                <Link href={href(locale, "/responsible-gaming")} className={item}>
                  {t.responsible.link}
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 space-y-1 text-sm text-ash">
          {(legal.operator || legal.registration) && <p>{[legal.operator, legal.registration].filter(Boolean).join(" · ")}</p>}
          <p>{t.footer.independent}</p>
          <p>
            © {new Date().getFullYear()} {tr(brand.name, locale)}. {t.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  );
}
