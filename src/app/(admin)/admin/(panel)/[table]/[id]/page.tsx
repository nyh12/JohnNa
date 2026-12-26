import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { RecordForm } from "@/components/admin/record-form";
import { PageTitle } from "@/components/admin/ui";
import { editable, fieldValue, isEditable } from "@/lib/admin/fields";
import { requireAdmin } from "@/lib/auth";
import { adminStore } from "@/lib/store";
import { deleteRecord, saveRecord } from "../../../actions";

export default async function RecordPage({ params }: { params: Promise<{ table: string; id: string }> }) {
  await requireAdmin();
  const { table, id: raw } = await params;
  if (!isEditable(table)) notFound();
  const { title, groups } = editable[table];
  const id = raw === "new" ? null : raw;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());
  const record = id ? await (await adminStore()).get(table, id) : { published: true, date: today, rating: 5, sort: 100 };
  if (!record) notFound();
  const values = Object.fromEntries(groups.flatMap((g) => g.fields).map((f) => [f.path, fieldValue(record, f)]));
  return (
    <>
      <PageTitle title={id ? `${title} 수정` : `${title} 등록`} back={[`/admin/${table}`, title]}>
        {id && <ConfirmButton action={deleteRecord.bind(null, table, id)} label="삭제" question="이 항목을 삭제할까요? 되돌릴 수 없습니다. 잠시 숨기려면 ‘공개’를 끄세요." />}
      </PageTitle>
      <RecordForm action={saveRecord.bind(null, table, id)} groups={groups} values={values} locked={id ? ["id"] : []} />
    </>
  );
}
