import Link from "next/link";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Empty, PageTitle } from "@/components/admin/ui";
import { dateTime, retentionCutoff } from "@/lib/admin/labels";
import { requireAdmin } from "@/lib/auth";
import { mailConfigured } from "@/lib/mail";
import { adminStore, storeMode, withDefaults } from "@/lib/store";
import { deleteExpired, loadDefaults } from "../actions";

export default async function Dashboard() {
  await requireAdmin();
  const store = await adminStore();
  const [saved, inquiries] = await Promise.all([store.get("settings", "site"), store.list("inquiries")]);
  const s = withDefaults(saved?.data);
  const fresh = inquiries.filter((q) => q.status === "new").sort((a, b) => b.created_at.localeCompare(a.created_at));
  const expired = inquiries.filter((q) => q.created_at < retentionCutoff(s.legal.retentionMonths)).length;

  const todo = [
    !s.contact.kakaoUrl && "카카오톡 상담 주소",
    !s.contact.telegramUrl && "텔레그램 상담 주소",
    !s.contact.phone && "전화번호",
    !s.contact.email && "이메일",
    !s.legal.operator && "상호(운영 법인)",
    !s.legal.privacyOfficer && "개인정보 보호책임자",
  ].filter(Boolean);

  return (
    <>
      <PageTitle title="현황" />
      <div className="max-w-4xl space-y-6">
        {!saved && (
          <section className="border border-gold p-6 sm:p-8">
            <h2 className="text-lg font-semibold">기본 콘텐츠를 불러와 주세요</h2>
            <p className="mt-2 text-fog">데이터베이스가 비어 있어 홈페이지에는 기본 문구가 나오고 있습니다. 불러온 뒤부터 서비스와 문구를 수정할 수 있습니다.</p>
            <form action={loadDefaults} className="mt-5">
              <button type="submit" className="btn btn-gold min-h-11">
                기본 콘텐츠 불러오기
              </button>
            </form>
          </section>
        )}

        <section>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-lg font-semibold">새 문의 {fresh.length}건</h2>
            <Link href="/admin/inquiries" className="link-line">
              전체 문의
            </Link>
          </div>
          {fresh.length ? (
            <ul className="divide-y divide-white/10 bg-char">
              {fresh.slice(0, 6).map((q) => (
                <li key={q.id}>
                  <Link href={`/admin/inquiries/${q.id}`} className="grid gap-x-6 gap-y-1 px-6 py-4 hover:bg-white/5 sm:grid-cols-[9rem_1fr_auto]">
                    <span className="font-semibold">{q.name}</span>
                    <span className="truncate text-fog">{q.message}</span>
                    <span className="text-sm text-ash">{dateTime(q.created_at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>확인하지 않은 문의가 없습니다.</Empty>
          )}
        </section>

        {todo.length > 0 && (
          <section className="bg-char p-6 sm:p-8">
            <h2 className="text-lg font-semibold">아직 입력하지 않은 정보</h2>
            <p className="mt-2 text-fog">{todo.join(", ")}</p>
            <Link href="/admin/settings" className="link-line mt-4 inline-flex min-h-9 items-center">
              기본 정보에서 입력
            </Link>
          </section>
        )}

        {expired > 0 && (
          <section className="bg-char p-6 sm:p-8">
            <h2 className="text-lg font-semibold">보관 기간이 지난 문의 {expired}건</h2>
            <p className="mt-2 text-fog">개인정보처리방침에 안내한 {s.legal.retentionMonths}개월이 지났습니다.</p>
            <ConfirmButton action={deleteExpired} label="모두 삭제" question={`보관 기간이 지난 문의 ${expired}건을 삭제할까요? 되돌릴 수 없습니다.`} className="mt-3" />
          </section>
        )}

        <section className="bg-char p-6 sm:p-8">
          <h2 className="text-lg font-semibold">연결 상태</h2>
          <dl className="mt-4 space-y-2">
            <div className="flex gap-6">
              <dt className="w-32 flex-none text-ash">데이터 저장</dt>
              <dd>{storeMode === "supabase" ? "Supabase" : "이 서버의 파일 (개발 또는 단일 서버용)"}</dd>
            </div>
            <div className="flex gap-6">
              <dt className="w-32 flex-none text-ash">문의 이메일 알림</dt>
              <dd>{mailConfigured() ? "켜짐" : "꺼짐. 문의는 이 화면에서 확인하세요."}</dd>
            </div>
          </dl>
        </section>
      </div>
    </>
  );
}
