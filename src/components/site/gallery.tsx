"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import type { Dictionary } from "@/content/dictionary";
import { tr } from "@/lib/i18n";
import { GALLERY_CATEGORIES, type GalleryCategory, type GalleryItem, type Locale } from "@/lib/types";
import { CloseIcon, NextIcon, PrevIcon } from "./icons";
import { calm } from "./motion";

/** Enlarges a few tiles so that any number of images fills whole rows of four. */
function spanFor(i: number, n: number): string {
  if (n < 4) return n === 1 ? "md:col-span-4 md:row-span-2" : n === 2 ? "md:col-span-2 md:row-span-2" : i === 0 ? "md:col-span-2 md:row-span-2" : "md:col-span-2";
  const extra = (4 - (n % 4)) % 4;
  const big = "md:col-span-2 md:row-span-2";
  const wide = "md:col-span-2";
  if (n === 4) return wide;
  if (extra === 0) return i === 0 ? big : i === 9 % n ? wide : "";
  if (extra === 1) return i === 0 ? wide : "";
  if (extra === 2) return i === 0 || i === n - 1 ? wide : "";
  return i === 0 ? big : "";
}

export function Gallery({ items, locale, t }: { items: GalleryItem[]; locale: Locale; t: Dictionary["gallery"] & { close: string } }) {
  const [filter, setFilter] = useState<GalleryCategory | "all">("all");
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const dragX = useRef<number | null>(null);

  const categories = GALLERY_CATEGORIES.filter((c) => items.some((i) => i.category === c));
  const shown = filter === "all" ? items : items.filter((i) => i.category === filter);
  const item = shown[index];

  const step = useCallback((d: number) => setIndex((i) => (i + d + shown.length) % shown.length), [shown.length]);
  const show = (i: number) => {
    setIndex(i);
    setOpen(true);
    dialog.current?.showModal();
  };
  const choose = (c: GalleryCategory | "all") => {
    setFilter(c);
    track.current?.scrollTo({ left: 0 });
  };

  return (
    <>
      <div role="group" aria-label={t.title} className="no-scrollbar -mx-[clamp(1.25rem,4vw,3rem)] mb-6 flex gap-7 overflow-x-auto px-[clamp(1.25rem,4vw,3rem)]">
        {(["all", ...categories] as const).map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={filter === c}
            onClick={() => choose(c)}
            className="min-h-11 flex-none border-b border-transparent text-fog transition-colors hover:text-white aria-pressed:border-gold aria-pressed:text-gold-light"
          >
            {c === "all" ? t.all : t.categories[c]}
          </button>
        ))}
      </div>

      <ul
        ref={track}
        className="no-scrollbar -mx-[clamp(1.25rem,4vw,3rem)] flex snap-x snap-mandatory gap-3 overflow-x-auto px-[clamp(1.25rem,4vw,3rem)] [scroll-padding-inline:clamp(1.25rem,4vw,3rem)] md:mx-0 md:grid md:auto-rows-[clamp(11rem,18vw,16rem)] md:grid-flow-dense md:grid-cols-4 md:overflow-visible md:px-0"
      >
        {shown.map((g, i) => (
          <li key={g.id} className={`w-[82vw] max-w-md flex-none snap-start md:w-auto md:max-w-none ${spanFor(i, shown.length)}`}>
            <button type="button" onClick={() => show(i)} aria-label={`${tr(g.alt, locale)}, ${t.open}`} className="group relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden bg-char md:aspect-auto md:h-full">
              <Image src={g.image} alt={tr(g.alt, locale)} fill sizes="(min-width: 768px) 50vw, 82vw" className="object-cover transition-transform duration-1000 ease-calm group-hover:scale-105" />
              <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-ink/85 to-transparent px-5 pb-4 pt-14 text-left font-display text-lg transition-opacity duration-300 md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100">
                {t.categories[g.category]}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-ash md:hidden">{t.swipe}</p>

      <dialog
        ref={dialog}
        aria-label={t.title}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink/96"
        onClose={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
      >
        {open && item && (
          <div className="grid h-full grid-rows-[auto_1fr_auto]">
            <div className="flex items-center justify-between px-5 py-3">
              <p className="tabular-nums text-fog">
                {index + 1} / {shown.length}
              </p>
              <button type="button" className="flex size-12 items-center justify-center hover:text-gold-light" aria-label={t.close} onClick={() => dialog.current?.close()}>
                <CloseIcon />
              </button>
            </div>
            <div
              className="relative min-h-0 touch-pan-y select-none overflow-hidden"
              onPointerDown={(e) => (dragX.current = e.clientX)}
              onPointerCancel={() => (dragX.current = null)}
              onPointerUp={(e) => {
                const d = dragX.current === null ? 0 : e.clientX - dragX.current;
                dragX.current = null;
                if (Math.abs(d) > 48) step(d < 0 ? 1 : -1);
              }}
            >
              <AnimatePresence initial={false}>
                <m.div key={item.id} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: calm }}>
                  <Image src={item.image} alt={tr(item.alt, locale)} fill sizes="100vw" draggable={false} className="object-contain" />
                </m.div>
              </AnimatePresence>
            </div>
            <div className="flex items-center justify-between gap-4 px-3 py-4 sm:px-5">
              <button type="button" className="flex size-12 flex-none items-center justify-center hover:text-gold-light" aria-label={t.prev} onClick={() => step(-1)}>
                <PrevIcon />
              </button>
              <p aria-live="polite" className="text-center text-fog">
                {tr(item.alt, locale)}
              </p>
              <button type="button" className="flex size-12 flex-none items-center justify-center hover:text-gold-light" aria-label={t.next} onClick={() => step(1)}>
                <NextIcon />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
