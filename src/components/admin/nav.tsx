"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const items = [
  ["/admin", "현황"],
  ["/admin/inquiries", "고객 문의"],
  ["/admin/services", "서비스"],
  ["/admin/notices", "공지사항"],
  ["/admin/reviews", "고객 리뷰"],
  ["/admin/gallery", "갤러리"],
  ["/admin/settings", "기본 정보"],
] as const;

export function AdminNav() {
  const path = usePathname();
  const list = useRef<HTMLUListElement>(null);
  // On phones the menu scrolls sideways: keep the current page in view.
  useEffect(() => {
    const ul = list.current;
    const on = ul?.querySelector<HTMLElement>("[aria-current]");
    if (ul && on) ul.scrollLeft = on.offsetLeft - (ul.clientWidth - on.offsetWidth) / 2;
  }, [path]);
  return (
    <nav aria-label="관리자 메뉴">
      <ul ref={list} className="no-scrollbar relative flex gap-1 overflow-x-auto px-3 pb-2 lg:mt-8 lg:block lg:space-y-1 lg:px-0">
        {items.map(([to, label]) => {
          const on = to === "/admin" ? path === to : path.startsWith(to);
          return (
            <li key={to} className="flex-none">
              <Link href={to} aria-current={on ? "page" : undefined} className="flex min-h-11 items-center px-3 text-fog transition-colors hover:text-white aria-[current]:bg-gold aria-[current]:font-semibold aria-[current]:text-ink">
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
