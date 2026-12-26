import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const { pathname } = url;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) return refreshSession(request);

  // Korean lives at the root; /ko is only the internal route.
  if (pathname === "/ko" || pathname.startsWith("/ko/")) {
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }
  if (pathname === "/en" || pathname.startsWith("/en/")) return NextResponse.next();

  url.pathname = `/ko${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

/** Keeps the Supabase login alive. Access itself is checked by requireAdmin(). */
async function refreshSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (url && key) {
    const db = createServerClient(url, key, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(list) {
          for (const { name, value } of list) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of list) response.cookies.set(name, value, { ...options, httpOnly: true });
        },
      },
    });
    await db.auth.getUser();
  }
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/((?!_next/|media/|.*\\.[a-zA-Z0-9]+$).*)"] };
