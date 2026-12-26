"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/(admin)/admin/actions";
import { statusLabels } from "@/lib/admin/labels";
import { INQUIRY_STATUSES, type InquiryStatus } from "@/lib/types";

export function InquiryStatusForm({ action, status, memo }: { action: (prev: FormState, form: FormData) => Promise<FormState>; status: InquiryStatus; memo: string }) {
  const [state, submit, pending] = useActionState(action, {});
  return (
    <form action={submit} className="space-y-5 bg-char p-6 sm:p-8">
      <label className="block">
        <span className="mb-2 block font-medium">진행 상태</span>
        <select key={status} name="status" defaultValue={status} className="field">
          {INQUIRY_STATUSES.map((s) => (
            <option key={s} value={s}>
              {statusLabels[s]}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-2 block font-medium">내부 메모</span>
        <textarea key={memo} name="memo" rows={5} defaultValue={memo} className="field" />
      </label>
      <div className="flex items-center gap-5">
        <button type="submit" disabled={pending} className="btn btn-gold min-h-11 disabled:opacity-60">
          {pending ? "저장 중" : "저장"}
        </button>
        <p role="status" className={state.ok ? "text-gold-light" : "text-alert"}>
          {!pending && state.message}
        </p>
      </div>
    </form>
  );
}
