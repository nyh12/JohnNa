"use client";

/* Previews show freshly uploaded files, so the image optimiser is not used here. */
/* eslint-disable @next/next/no-img-element */
import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { uploadImage, type FormState } from "@/app/(admin)/admin/actions";
import type { Field, Group } from "@/lib/admin/fields";

type Props = {
  action: (prev: FormState, form: FormData) => Promise<FormState>;
  groups: Group[];
  values: Record<string, string>;
  /** Paths that cannot be changed on an existing record. */
  locked?: string[];
};

/** Shrinks large photos in the browser: uploads stay quick and under host limits. */
async function shrink(file: File): Promise<File> {
  const MAX = 2400;
  try {
    const bitmap = await createImageBitmap(file);
    const k = Math.min(1, MAX / Math.max(bitmap.width, bitmap.height));
    if (k === 1 && file.size < 1_500_000) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * k);
    canvas.height = Math.round(bitmap.height * k);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/webp", 0.88));
    return blob ? new File([blob], "image.webp", { type: blob.type }) : file;
  } catch {
    return file; // The server decides whether it is an image at all.
  }
}

function ImageInput({ field, value, invalid }: { field: Field; value: string; invalid?: boolean }) {
  const [url, setUrl] = useState(value);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pick = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError("");
    const body = new FormData();
    body.set("file", await shrink(file));
    const result = await uploadImage(body).catch(() => ({ url: undefined, error: "이미지를 올리지 못했습니다." }));
    if (result.url) setUrl(result.url);
    else setError(result.error ?? "이미지를 올리지 못했습니다.");
    setBusy(false);
  };
  return (
    <div className="flex flex-wrap items-center gap-5">
      <input type="hidden" name={field.path} value={url} />
      {url ? <img src={url} alt="현재 이미지" className="h-28 w-44 bg-ink object-cover" /> : <span className="flex h-28 w-44 items-center justify-center bg-ink text-sm text-ash">이미지 없음</span>}
      <div>
        <input
          id={field.path}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          disabled={busy}
          aria-invalid={invalid || undefined}
          onChange={(e) => pick(e.target.files?.[0])}
          className="block max-w-full text-sm file:mr-3 file:min-h-11 file:cursor-pointer file:border-0 file:bg-white/12 file:px-4 file:text-white"
        />
        <div className="mt-2 flex min-h-6 gap-4 text-sm">
          {busy && <span className="text-fog">올리는 중</span>}
          {error && <span role="alert" className="text-alert">{error}</span>}
          {url && !field.required && !busy && (
            <button type="button" className="link-line" onClick={() => setUrl("")}>
              이미지 빼기
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function RecordForm({ action, groups, values, locked = [] }: Props) {
  const [state, submit, pending] = useActionState(action, {});
  const [dirty, setDirty] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.errors) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setDirty(false);
    startTransition(() => submit(data));
  };

  const input = (f: Field) => {
    const error = state.errors?.[f.path];
    const props = {
      id: f.path,
      name: f.path,
      defaultValue: values[f.path],
      className: "field",
      "aria-invalid": error ? true : undefined,
      "aria-describedby": [f.hint && `${f.path}-hint`, error && `${f.path}-error`].filter(Boolean).join(" ") || undefined,
    };
    switch (f.type) {
      case "image":
        return <ImageInput field={f} value={values[f.path]} invalid={Boolean(error)} />;
      case "area":
      case "lines":
        return <textarea {...props} rows={/description|body|notice|features/.test(f.path) && !/items|steps|team|seo|brand|hero/.test(f.path) ? 7 : 3} />;
      case "select":
        return (
          <select {...props}>
            {f.options!.map(([v, label]) => (
              <option key={v} value={v}>
                {label}
              </option>
            ))}
          </select>
        );
      case "number":
        return <input {...props} type="number" min={f.min} max={f.max} />;
      case "date":
        return <input {...props} type="date" />;
      default:
        return <input {...props} type="text" inputMode={f.type === "url" ? "url" : f.type === "email" ? "email" : undefined} readOnly={locked.includes(f.path)} />;
    }
  };

  return (
    <form ref={form} action={submit} onSubmit={onSubmit} onInput={() => setDirty(true)} noValidate className="max-w-4xl space-y-6 pb-24">
      {groups.map((g) => (
        <fieldset key={g.title} className="bg-char p-5 sm:p-8">
          <legend className="float-left mb-2 w-full text-lg font-semibold">{g.title}</legend>
          {g.hint && <p className="clear-both mb-5 text-fog">{g.hint}</p>}
          <div className="clear-both grid gap-x-5 gap-y-6 pt-3 sm:grid-cols-2">
            {g.fields.map((f) => {
              const error = state.errors?.[f.path];
              if (f.type === "bool")
                return (
                  <label key={f.path} className="flex min-h-11 items-center gap-3 sm:col-span-2">
                    <input type="checkbox" name={f.path} defaultChecked={values[f.path] === "on"} className="check" />
                    {f.label}
                  </label>
                );
              return (
                <div key={f.path} className={f.half ? "" : "sm:col-span-2"}>
                  <label htmlFor={f.path} className="mb-2 block font-medium">
                    {f.label}
                    {f.required && <span className="ml-1.5 text-sm font-normal text-gold">필수</span>}
                  </label>
                  {input(f)}
                  {f.hint && (
                    <p id={`${f.path}-hint`} className="mt-1.5 text-sm text-ash">
                      {f.hint}
                    </p>
                  )}
                  {error && (
                    <p id={`${f.path}-error`} className="mt-1.5 text-sm text-alert">
                      {error}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}
      <div className="fixed inset-x-0 bottom-0 z-10 flex items-center gap-5 border-t border-white/12 bg-ink px-5 py-3 sm:px-8 lg:left-60 lg:px-12">
        <button type="submit" disabled={pending} className="btn btn-gold min-h-11 disabled:opacity-60">
          {pending ? "저장 중" : "저장"}
        </button>
        <p role="status" className={state.ok ? "text-gold-light" : "text-alert"}>
          {!pending && !dirty && state.message}
        </p>
      </div>
    </form>
  );
}
