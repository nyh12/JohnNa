"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { getDictionary } from "@/content/dictionary";
import { href } from "@/lib/i18n";

export default function NotFound() {
  const locale = useParams().locale === "en" ? "en" : "ko";
  const t = getDictionary(locale).notFound;
  return (
    <div className="wrap flex min-h-[80svh] flex-col items-start justify-center pt-24">
      <h1 className="display-2">{t.title}</h1>
      <p className="mt-4 text-lg text-fog">{t.body}</p>
      <Link href={href(locale, "/")} className="btn btn-gold mt-9">
        {t.home}
      </Link>
    </div>
  );
}
