import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { InquiryStatusForm } from "@/components/admin/inquiry-status";
import { PageTitle } from "@/components/admin/ui";
import { getDictionary } from "@/content/dictionary";
import { dateTime } from "@/lib/admin/labels";
import { requireAdmin } from "@/lib/auth";
import { telHref } from "@/lib/channels";
import { adminStore } from "@/lib/store";
import { deleteInquiry, updateInquiry } from "../../../actions";

export default async function InquiryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const store = await adminStore();
  const [q, services] = await Promise.all([store.get("inquiries", id), store.list("services")]);
  if (!q) notFound();
  const rows: [string, React.ReactNode][] = [
    ["접수", dateTime(q.created_at)],
    ["국적", getDictionary("ko").form.nationalities[q.nationality] ?? q.nationality],
    ["연락처", q.phone && <a className="link-line" href={telHref(q.phone)}>{q.phone}</a>],
    ["카카오톡", q.kakao],
    ["텔레그램", q.telegram],
    ["이메일", q.email && <a className="link-line" href={`mailto:${q.email}`}>{q.email}</a>],
    ["서비스", services.find((s) => s.id === q.service)?.title.ko ?? q.service],
    ["도착일", q.arrival],
    ["출발일", q.departure],
    ["인원", q.guests && `${q.guests}명`],
    ["작성 언어", q.locale === "ko" ? "한국어" : "영어"],
    ["개인정보 동의", dateTime(q.consent_at)],
  ];
  return (
    <>
      <PageTitle title={q.name} back={["/admin/inquiries", "전체 문의"]} />
      <div className="grid max-w-5xl gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="bg-char p-6 sm:p-8">
          <p className="whitespace-pre-line text-lg">{q.message}</p>
          <dl className="mt-8 space-y-3 border-t border-white/12 pt-6">
            {rows
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k} className="grid grid-cols-[7rem_1fr] gap-3">
                  <dt className="text-ash">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
          </dl>
        </div>
        <div className="space-y-5">
          <InquiryStatusForm action={updateInquiry.bind(null, q.id)} status={q.status} memo={q.memo} />
          <ConfirmButton action={deleteInquiry.bind(null, q.id)} label="문의 삭제" question={`${q.name} 님의 문의를 삭제할까요? 되돌릴 수 없습니다.`} />
        </div>
      </div>
    </>
  );
}
