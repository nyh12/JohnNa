import Link from "next/link";
import { Empty, Flash, PageTitle } from "@/components/admin/ui";
import { dateTime, statusLabels } from "@/lib/admin/labels";
import { requireAdmin } from "@/lib/auth";
import { adminStore } from "@/lib/store";
import { INQUIRY_STATUSES } from "@/lib/types";

export default async function Inquiries({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAdmin();
  const query = await searchParams;
  const store = await adminStore();
  const [all, services] = await Promise.all([store.list("inquiries"), store.list("services")]);
  const status = INQUIRY_STATUSES.find((s) => s === query.status);
  const rows = all.filter((q) => !status || q.status === status).sort((a, b) => b.created_at.localeCompare(a.created_at));
  const service = (id: string) => services.find((s) => s.id === id)?.title.ko ?? id;
  return (
    <>
      <PageTitle title="고객 문의">
        {all.length > 0 && (
          // A file download, not a page to navigate to.
          // eslint-disable-next-line @next/next/no-html-link-for-pages
          <a href="/admin/inquiries/export" className="btn btn-line min-h-11">
            CSV로 내려받기
          </a>
        )}
      </PageTitle>
      <Flash query={query} />
      <ul className="mb-5 flex flex-wrap gap-x-6">
        {([undefined, ...INQUIRY_STATUSES] as const).map((s) => (
          <li key={s ?? "all"}>
            <Link
              href={s ? `/admin/inquiries?status=${s}` : "/admin/inquiries"}
              aria-current={s === status ? "page" : undefined}
              className="flex min-h-11 items-center border-b border-transparent text-fog hover:text-white aria-[current]:border-gold aria-[current]:text-gold-light"
            >
              {s ? statusLabels[s] : "전체"} {s ? all.filter((q) => q.status === s).length : all.length}
            </Link>
          </li>
        ))}
      </ul>
      {rows.length ? (
        <ul className="divide-y divide-white/10 bg-char">
          {rows.map((q) => (
            <li key={q.id}>
              <Link href={`/admin/inquiries/${q.id}`} className="grid gap-x-6 gap-y-1 px-6 py-5 hover:bg-white/5 md:grid-cols-[5rem_10rem_11rem_1fr_auto] md:items-baseline">
                <span className={q.status === "new" ? "font-semibold text-gold-light" : "text-ash"}>{statusLabels[q.status]}</span>
                <span className="font-semibold">{q.name}</span>
                <span className="text-fog">{service(q.service)}</span>
                <span className="truncate text-fog">{q.message}</span>
                <span className="text-sm text-ash">{dateTime(q.created_at)}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>해당하는 문의가 없습니다.</Empty>
      )}
    </>
  );
}
