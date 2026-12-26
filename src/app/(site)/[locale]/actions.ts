"use server";

import { getDictionary } from "@/content/dictionary";
import { isLocale } from "@/lib/i18n";
import { parseInquiry, type InquiryState } from "@/lib/inquiry";
import { mailConfigured, mailInquiry } from "@/lib/mail";
import { allow, clientIp } from "@/lib/rate-limit";
import { getServices, inquiryStore } from "@/lib/store";
import type { Inquiry } from "@/lib/types";

export async function submitInquiry(localeArg: string, _prev: InquiryState, form: FormData): Promise<InquiryState> {
  const locale = isLocale(localeArg) ? localeArg : "ko";
  const t = getDictionary(locale).form;

  // Hidden field that only bots fill in. Answer as usual so they learn nothing.
  if (form.get("website")) return { status: "sent" };

  const { data, fields } = parseInquiry(form, t.errors);
  if (!data) return { status: "error", message: t.errors.summary, fields };

  const service = (await getServices()).find((s) => s.id === data.service);
  if (!service) return { status: "error", message: t.errors.summary, fields: { service: t.errors.service } };

  if (!allow(`inquiry:${await clientIp()}`, 5, 10 * 60_000)) return { status: "error", message: t.errors.rate };

  const now = new Date().toISOString();
  const inquiry: Inquiry = {
    id: crypto.randomUUID(),
    created_at: now,
    locale,
    name: data.name,
    nationality: data.nationality,
    phone: data.phone,
    kakao: data.kakao,
    telegram: data.telegram,
    email: data.email,
    service: data.service,
    arrival: data.arrival,
    departure: data.departure,
    guests: data.guests,
    message: data.message,
    consent_at: now,
    status: "new",
    memo: "",
  };

  // Saved or mailed is enough to have received it; the visitor is told only if both fail.
  const results = await Promise.allSettled([
    inquiryStore().put("inquiries", inquiry),
    mailConfigured() ? mailInquiry(inquiry, service.title.ko) : Promise.reject(new Error("mail is not configured")),
  ]);
  const [saved, mailed] = results;
  if (saved.status === "rejected") console.error("Inquiry was not saved:", saved.reason);
  if (mailed.status === "rejected" && mailConfigured()) console.error("Inquiry was not mailed:", mailed.reason);
  if (results.every((r) => r.status === "rejected")) return { status: "error", message: t.errors.server };

  return { status: "sent" };
}
