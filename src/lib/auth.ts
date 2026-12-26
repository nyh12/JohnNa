import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { storeMode } from "./store";
import { sessionClient } from "./store/supabase";

/**
 * Two sign-in modes, matching the store in use:
 * - supabase: Supabase Auth account that is also listed in the `admins` table.
 * - local: a single password from ADMIN_PASSWORD and a signed, expiring cookie.
 */
const COOKIE = "vc_admin";
const HOURS = 8;
const MIN_PASSWORD = 12;

const password = () => process.env.ADMIN_PASSWORD ?? "";
export const localAuthReady = () => password().length >= MIN_PASSWORD;

const digest = (v: string) => createHash("sha256").update(v).digest();
const same = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));
// The key includes the password, so changing it signs everyone out.
const sign = (v: string) => createHmac("sha256", `${process.env.ADMIN_SESSION_SECRET ?? ""}:${password()}`).update(v).digest("base64url");

export type Admin = { email: string };

export const getAdmin = cache(async (): Promise<Admin | null> => {
  if (storeMode === "supabase") {
    const db = await sessionClient();
    const { data } = await db.auth.getUser();
    if (!data.user) return null;
    const { data: isAdmin } = await db.rpc("is_admin");
    return isAdmin === true ? { email: data.user.email ?? "" } : null;
  }
  if (!localAuthReady()) return null;
  const [exp, mac] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!exp || !mac || !same(mac, sign(exp)) || Number(exp) < Date.now()) return null;
  return { email: "admin" };
});

/** Call at the top of every admin page and every admin action. */
export async function requireAdmin(): Promise<Admin> {
  return (await getAdmin()) ?? redirect("/admin/login");
}

export async function signIn(email: string, pass: string): Promise<boolean> {
  if (storeMode === "supabase") {
    const db = await sessionClient();
    const { error } = await db.auth.signInWithPassword({ email, password: pass });
    if (error) return false;
    const { data: isAdmin } = await db.rpc("is_admin");
    if (isAdmin !== true) await db.auth.signOut();
    return isAdmin === true;
  }
  if (!localAuthReady() || !same(pass, password())) return false;
  const exp = String(Date.now() + HOURS * 3600_000);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: HOURS * 3600,
  });
  return true;
}

export async function signOut(): Promise<void> {
  if (storeMode === "supabase") await (await sessionClient()).auth.signOut();
  (await cookies()).delete(COOKIE);
}
