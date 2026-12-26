"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/content/dictionary";
import { href } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import { CloseIcon, Mark, MenuIcon } from "./icons";
import { SectionLink } from "./section-link";

const SECTIONS = ["about", "services", "benefits", "gallery", "contact"] as const;

export function Header({ locale, wordmark, t }: { locale: Locale; wordmark: string; t: Dictionary }) {
  const [solid, setSolid] = useState(false);
  const [active, setActive] = useState("home");
  const menu = useRef<HTMLDialogElement>(null);
  // The server sees the internal /ko path, the browser the public one; normalise both.
  const path = usePathname().replace(/^\/(ko|en)(?=\/|$)/, "") || "/";

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (path !== "/") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const id of ["home", ...SECTIONS]) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [path]);

  const items = [
    { id: "home", label: t.nav.home, to: href(locale, "/#home") },
    ...SECTIONS.map((id) => ({ id, label: t.nav[id], to: href(locale, `/#${id}`) })),
  ];
  const current = path === "/" ? active : "";
  const other: Locale = locale === "ko" ? "en" : "ko";
  const close = () => menu.current?.close();

  const language = (
    <Link href={href(other, path)} hrefLang={other} lang={other} className="flex min-h-11 items-center px-2 text-sm font-medium text-fog transition-colors hover:text-gold-light">
      {other === "en" ? "English" : "한국어"}
    </Link>
  );

  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${solid || path !== "/" ? "bg-ink/95" : "bg-transparent"}`}>
      <a href="#main" className="btn btn-gold absolute left-2 top-2 z-10 -translate-y-[200%] focus:translate-y-0">
        {t.skip}
      </a>
      <div className="wrap flex h-18 items-center justify-between gap-6 lg:h-20">
        <SectionLink href={href(locale, "/#home")} className="flex min-h-11 items-center gap-3 font-display text-[1.05rem] tracking-[0.14em] sm:text-xl">
          <Mark className="w-7 text-gold sm:w-8" />
          {wordmark}
        </SectionLink>

        <nav aria-label={t.menu} className="hidden xl:block">
          <ul className="flex gap-8 text-[0.8125rem] font-medium tracking-wide">
            {items.map((i) => (
              <li key={i.id}>
                <SectionLink
                  href={i.to}
                  aria-current={current === i.id ? "location" : undefined}
                  className="flex min-h-11 items-center border-b border-transparent text-white/85 transition-colors hover:text-gold-light aria-[current]:border-gold aria-[current]:text-gold-light"
                >
                  {i.label}
                </SectionLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 sm:gap-4">
          <div className="hidden sm:block">{language}</div>
          <SectionLink href={href(locale, "/#contact")} className="btn btn-gold hidden min-h-11 px-6 text-sm md:inline-flex">
            {t.consult}
          </SectionLink>
          <button type="button" className="-mr-2.5 flex size-11 items-center justify-center xl:hidden" aria-label={t.menu} aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
            <MenuIcon />
          </button>
        </div>
      </div>

      <dialog
        ref={menu}
        aria-label={t.menu}
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-md translate-x-0 bg-char transition-[opacity,translate,display,overlay] transition-discrete duration-400 ease-calm backdrop:bg-black/70 not-open:translate-x-8 not-open:opacity-0 starting:open:translate-x-8 starting:open:opacity-0"
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        <div className="flex h-full flex-col overflow-y-auto px-6 pb-8">
          <div className="flex h-18 flex-none items-center justify-between">
            {language}
            <button type="button" className="-mr-2.5 flex size-11 items-center justify-center" aria-label={t.close} onClick={close}>
              <CloseIcon />
            </button>
          </div>
          <ul className="my-auto py-6">
            {items.map((i) => (
              <li key={i.id}>
                <SectionLink href={i.to} onClick={close} className="block py-3 font-display text-3xl transition-colors hover:text-gold-light">
                  {i.label}
                </SectionLink>
              </li>
            ))}
          </ul>
          <SectionLink href={href(locale, "/#contact")} onClick={close} className="btn btn-gold w-full flex-none">
            {t.consult}
          </SectionLink>
        </div>
      </dialog>
    </header>
  );
}
