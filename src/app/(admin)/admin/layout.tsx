import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../../fonts.css";
import "../../globals.css";

export const metadata: Metadata = { title: "관리자", robots: { index: false, follow: false } };

// Never prerender: sign-in state and server settings are only known per request.
export const dynamic = "force-dynamic";

export default function AdminRoot({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body className="text-[0.9375rem]">{children}</body>
    </html>
  );
}
