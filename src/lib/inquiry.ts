import { z } from "zod";
import type { Dictionary } from "@/content/dictionary";

export type InquiryField = Exclude<keyof Dictionary["form"]["errors"], "summary" | "rate" | "server" | "long">;
export type InquiryState = { status: "idle" | "sent" | "error"; message?: string; fields?: Partial<Record<InquiryField, string>> };

const text = (max: number) => z.string().trim().max(max, "long");
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const optionalDate = z
  .string()
  .trim()
  .refine((v) => v === "" || (DATE.test(v) && !Number.isNaN(Date.parse(v))))
  .transform((v) => v || null);

/** Messages are keys of dictionary.form.errors, translated by the caller. */
export const inquirySchema = z
  .object({
    name: text(80).min(1),
    nationality: z.string().regex(/^[A-Z]{2,5}$/),
    phone: text(40).refine((v) => v === "" || (/^[+\d\s()-]+$/.test(v) && v.replace(/\D/g, "").length >= 6)),
    kakao: text(80),
    telegram: text(80),
    email: text(160).refine((v) => v === "" || z.email().safeParse(v).success),
    service: z.string().min(1).max(80),
    arrival: optionalDate,
    departure: optionalDate,
    guests: z
      .string()
      .trim()
      .refine((v) => v === "" || (/^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 200))
      .transform((v) => (v ? Number(v) : null)),
    message: text(4000).min(5),
    adult: z.literal("on"),
    consent: z.literal("on"),
  })
  .superRefine((v, ctx) => {
    if (!v.phone && !v.kakao && !v.telegram && !v.email) ctx.addIssue({ code: "custom", path: ["contact"], message: "contact" });
    // One day of slack: the visitor may be a time zone behind the server.
    const today = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
    if (v.arrival && v.arrival < today) ctx.addIssue({ code: "custom", path: ["arrival"], message: "arrival" });
    if (v.departure && v.departure < (v.arrival ?? today)) ctx.addIssue({ code: "custom", path: ["departure"], message: "departure" });
  });

export function parseInquiry(form: FormData, errors: Dictionary["form"]["errors"]) {
  const raw = Object.fromEntries(Object.keys(inquirySchema.shape).map((k) => [k, String(form.get(k) ?? "")]));
  const result = inquirySchema.safeParse(raw);
  if (result.success) return { data: result.data };

  const fields: InquiryState["fields"] = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as InquiryField;
    fields[key] ??= issue.message === "long" ? errors.long : errors[key];
  }
  // Cross-field rules do not run while other fields are invalid; add this one so it shows at once.
  if (!raw.phone.trim() && !raw.kakao.trim() && !raw.telegram.trim() && !raw.email.trim()) fields.contact = errors.contact;
  return { fields };
}
