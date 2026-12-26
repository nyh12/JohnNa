import type { Dictionary } from "@/content/dictionary";
import { href } from "./i18n";
import type { Locale, SiteSettings } from "./types";

export type ChannelKey = "kakao" | "telegram" | "phone";
export type Channel = { key: ChannelKey; label: string; short: string; href: string; external: boolean; ready: boolean };

export const isHttpsUrl = (v: string) => /^https:\/\/[^\s]+$/i.test(v);
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

/** Consultation buttons. A channel without an address leads to the inquiry form. */
export function getChannels(settings: SiteSettings, locale: Locale, t: Dictionary): Channel[] {
  const { kakaoUrl, telegramUrl, phone } = settings.contact;
  const make = (key: ChannelKey, label: string, short: string, target: string, external: boolean): Channel => ({
    key,
    label,
    short,
    href: target || href(locale, `/?via=${key}#contact`),
    external: Boolean(target) && external,
    ready: Boolean(target),
  });
  return [
    make("kakao", t.contact.kakao, "KAKAO TALK", isHttpsUrl(kakaoUrl) ? kakaoUrl : "", true),
    make("telegram", t.contact.telegram, "TELEGRAM", isHttpsUrl(telegramUrl) ? telegramUrl : "", true),
    make("phone", t.contact.phone, "CALL", /\d{4}/.test(phone) ? telHref(phone) : "", false),
  ];
}
