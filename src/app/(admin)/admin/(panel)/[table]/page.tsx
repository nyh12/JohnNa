/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import { Empty, Flash, PageTitle } from "@/components/admin/ui";
import { editable, isEditable, type EditableTable } from "@/lib/admin/fields";
import { dictionaryCategories } from "@/lib/admin/labels";
import { requireAdmin } from "@/lib/auth";
import { adminStore, type Store } from "@/lib/store";

type Row = { id: string; title: string; detail: string; image?: string; published: boolean };

/** What the list shows for each kind of record, in display order. */
async function rowsOf(table: EditableTable, store: Store): Promise<Row[]> {
  switch (table) {
    case "services":
      return (await store.list("services")).sort((a, b) => a.sort - b.sort).map((s) => ({ ...s, title: s.title.ko, detail: s.name }));
    case "gallery":
      return (await store.list("gallery")).sort((a, b) => a.sort - b.sort).map((g) => ({ ...g, title: g.alt.ko, detail: dictionaryCategories[g.category] }));
    case "notices":
      return (await store.list("notices")).sort((a, b) => b.date.localeCompare(a.date)).map((n) => ({ ...n, title: n.title.ko, detail: n.pinned ? `${n.date} 고정` : n.date }));
    case "reviews":
      return (await store.list("reviews")).sort((a, b) => b.date.localeCompare(a.date)).map((r) => ({ ...r, title: r.body, detail: `${r.nickname}, ${r.rating}점, ${r.date}` }));
  }
}

type Props = { params: Promise<{ table: string }>; searchParams: Promise<Record<string, string | undefined>> };

export default async function TablePage({ params, searchParams }: Props) {
  await requireAdmin();
  const { table } = await params;
  if (!isEditable(table)) notFound();
  const rows = await rowsOf(table, await adminStore());
  return (
    <>
      <PageTitle title={editable[table].title}>
        <Link href={`/admin/${table}/new`} className="btn btn-gold min-h-11">
          새로 등록
        </Link>
      </PageTitle>
      <Flash query={await searchParams} />
      {rows.length ? (
        <ul className="divide-y divide-white/10 bg-char">
          {rows.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/${table}/${r.id}`} className="flex items-center gap-5 px-5 py-4 hover:bg-white/5">
                {r.image && <img src={r.image} alt="" loading="lazy" className="h-14 w-20 flex-none object-cover" />}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{r.title}</span>
                  <span className="block text-sm text-ash">{r.detail}</span>
                </span>
                <span className={r.published ? "text-sm text-fog" : "text-sm text-gold"}>{r.published ? "공개" : "비공개"}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>등록된 항목이 없습니다.</Empty>
      )}
    </>
  );
}
