import Link from "next/link";
import type { ReactNode } from "react";

export const PageTitle = ({ title, back, children }: { title: string; back?: [string, string]; children?: ReactNode }) => (
  <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
    <div>
      {back && (
        <Link href={back[0]} className="link-line mb-3 inline-flex min-h-9 items-center text-sm">
          {back[1]}
        </Link>
      )}
      <h1 className="font-display text-3xl sm:text-4xl">{title}</h1>
    </div>
    {children}
  </div>
);

export const Flash = ({ query }: { query: Record<string, string | string[] | undefined> }) =>
  query.saved || query.deleted ? (
    <p role="status" className="mb-6 border border-gold/50 px-5 py-3 text-gold-light">
      {query.saved ? "저장했습니다." : "삭제했습니다."}
    </p>
  ) : null;

export const Empty = ({ children }: { children: ReactNode }) => <p className="bg-char px-6 py-12 text-fog">{children}</p>;
