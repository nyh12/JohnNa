import Link from "next/link";
import type { ReactNode } from "react";
import { AdminNav } from "@/components/admin/nav";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="border-b border-white/12 bg-char lg:border-b-0 lg:border-r">
        <div className="lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:p-6">
          <div className="flex items-center justify-between px-5 pt-3 lg:px-0 lg:pt-0">
            <Link href="/admin" className="font-display text-xl">
              관리자
            </Link>
            <div className="flex items-center gap-4 text-sm lg:hidden">
              <Exit />
            </div>
          </div>
          <AdminNav />
          <div className="mt-auto hidden space-y-1 text-sm lg:block">
            <Exit />
          </div>
        </div>
      </aside>
      <main className="min-w-0 px-5 py-8 sm:px-8 lg:px-12 lg:py-12">{children}</main>
    </div>
  );
}

const Exit = () => (
  <>
    {/* A plain link: the site has its own root layout. */}
    <a href="/" target="_blank" className="flex min-h-10 items-center text-fog hover:text-white">
      홈페이지 보기
    </a>
    <form action={logout}>
      <button type="submit" className="flex min-h-10 items-center text-fog hover:text-white">
        로그아웃
      </button>
    </form>
  </>
);
