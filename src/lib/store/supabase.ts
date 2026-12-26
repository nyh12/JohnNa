import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { seed } from "./seed";
import type { Store } from "./types";

const url = process.env.SUPABASE_URL ?? "";
const anonKey = process.env.SUPABASE_ANON_KEY ?? "";
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export const supabaseConfigured = Boolean(url && anonKey);

const BUCKET = "media";
const noSession = { auth: { persistSession: false, autoRefreshToken: false } };

/** Anonymous visitor: row level security only exposes published content. */
export const anonClient = () => createClient(url, anonKey, noSession);

/** Bypasses row level security. Only used on the server to file an inquiry. */
export function serviceClient(): SupabaseClient {
  if (!serviceKey) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  return createClient(url, serviceKey, noSession);
}

/** The signed-in administrator; every query still passes row level security. */
export async function sessionClient(): Promise<SupabaseClient> {
  const jar = await cookies();
  return createServerClient(url, anonKey, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(list) {
        try {
          for (const { name, value, options } of list) jar.set(name, value, { ...options, httpOnly: true });
        } catch {
          // Pages cannot write cookies; proxy.ts refreshes the session instead.
        }
      },
    },
  });
}

export function supabaseStore(db: SupabaseClient): Store {
  const fail = (action: string, error: { message: string } | null) => {
    if (error) throw new Error(`Supabase ${action}: ${error.message}`);
  };
  return {
    async list(table) {
      const { data, error } = await db.from(table).select("*");
      fail(`list ${table}`, error);
      return data ?? [];
    },
    async get(table, id) {
      const { data, error } = await db.from(table).select("*").eq("id", id).maybeSingle();
      fail(`get ${table}`, error);
      return data;
    },
    async put(table, row) {
      const { error } = await db.from(table).upsert(row);
      fail(`put ${table}`, error);
    },
    async remove(table, id) {
      const { error } = await db.from(table).delete().eq("id", id);
      fail(`remove ${table}`, error);
    },
    async putImage(name, type, bytes) {
      const { error } = await db.storage.from(BUCKET).upload(name, bytes, { contentType: type, cacheControl: "31536000" });
      fail("upload", error);
      return db.storage.from(BUCKET).getPublicUrl(name).data.publicUrl;
    },
  };
}

/** Until the default content is loaded from /admin, visitors see the built-in copy. */
export function withSeedFallback(store: Store): Store {
  let ready: Promise<boolean> | undefined;
  const initialised = () => (ready ??= store.get("settings", "site").then(Boolean));
  return {
    ...store,
    list: async (table) => ((await initialised()) ? store.list(table) : structuredClone(seed[table])),
    get: async (table, id) =>
      (await initialised()) ? store.get(table, id) : (structuredClone(seed[table]).find((r) => r.id === id) ?? null),
  };
}
