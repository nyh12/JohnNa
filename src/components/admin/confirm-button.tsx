"use client";

import { useRef, useTransition } from "react";

/** Asks before running an action that cannot be undone. */
export function ConfirmButton({ action, label, question, className = "" }: { action: () => Promise<void>; label: string; question: string; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, start] = useTransition();
  return (
    <>
      <button type="button" className={`min-h-11 text-alert hover:underline ${className}`} onClick={() => dialog.current?.showModal()}>
        {label}
      </button>
      <dialog ref={dialog} className="m-auto w-[min(92vw,26rem)] bg-char p-7 backdrop:bg-black/70">
        <p className="text-lg">{question}</p>
        <div className="mt-7 flex justify-end gap-3">
          <button type="button" className="btn btn-line min-h-11" onClick={() => dialog.current?.close()}>
            취소
          </button>
          <button
            type="button"
            disabled={pending}
            className="btn min-h-11 bg-alert text-ink disabled:opacity-60"
            onClick={() =>
              start(async () => {
                await action();
                dialog.current?.close();
              })
            }
          >
            {label}
          </button>
        </div>
      </dialog>
    </>
  );
}
