import "server-only";
import type { Inquiry } from "./types";

export const mailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.INQUIRY_EMAIL_TO && process.env.INQUIRY_EMAIL_FROM);

/** Sends the inquiry to the operator through Resend (https://resend.com). */
export async function mailInquiry(q: Inquiry, serviceTitle: string): Promise<void> {
  const rows: [string, string | number | null][] = [
    ["이름", q.name],
    ["국적", q.nationality],
    ["연락처", q.phone],
    ["카카오톡", q.kakao],
    ["텔레그램", q.telegram],
    ["이메일", q.email],
    ["서비스", serviceTitle],
    ["도착일", q.arrival],
    ["출발일", q.departure],
    ["인원", q.guests],
    ["언어", q.locale],
  ];
  const text = `${rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${q.message}`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.INQUIRY_EMAIL_FROM,
      to: process.env.INQUIRY_EMAIL_TO!.split(",").map((v) => v.trim()),
      subject: `[상담 문의] ${q.name.replace(/[\r\n]/g, " ")} / ${serviceTitle}`,
      text,
      ...(q.email ? { reply_to: q.email } : {}),
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Resend responded ${res.status}`);
}
