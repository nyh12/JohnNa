import { statusLabels } from "@/lib/admin/labels";
import { getAdmin } from "@/lib/auth";
import { adminStore } from "@/lib/store";

/** Quotes a value and stops spreadsheets from running text that looks like a formula. */
const cell = (v: unknown) => {
  const s = String(v ?? "");
  return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

export async function GET() {
  if (!(await getAdmin())) return new Response("Unauthorized", { status: 401 });
  const rows = (await (await adminStore()).list("inquiries")).sort((a, b) => b.created_at.localeCompare(a.created_at));
  const head = ["접수일시", "상태", "이름", "국적", "연락처", "카카오톡", "텔레그램", "이메일", "서비스", "도착일", "출발일", "인원", "문의 내용", "메모"];
  const body = rows.map((q) => [q.created_at, statusLabels[q.status], q.name, q.nationality, q.phone, q.kakao, q.telegram, q.email, q.service, q.arrival, q.departure, q.guests, q.message, q.memo]);
  // The byte order mark makes Excel read Korean correctly.
  return new Response("\uFEFF" + [head, ...body].map((r) => r.map(cell).join(",")).join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="inquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
