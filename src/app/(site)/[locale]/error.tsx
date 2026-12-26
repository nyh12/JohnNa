"use client";

import { useParams } from "next/navigation";
import { useEffect } from "react";
import { getDictionary } from "@/content/dictionary";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = getDictionary(useParams().locale === "en" ? "en" : "ko").error;
  useEffect(() => console.error(error), [error]);
  return (
    <div className="wrap flex min-h-[80svh] flex-col items-start justify-center pt-24">
      <h1 className="display-2">{t.title}</h1>
      <p className="mt-4 text-lg text-fog">{t.body}</p>
      <button type="button" onClick={reset} className="btn btn-gold mt-9">
        {t.retry}
      </button>
    </div>
  );
}
