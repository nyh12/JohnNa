import "server-only";
import { cache } from "react";
import { defaultSettings } from "@/content/settings";
import type { SiteSettings } from "../types";
import { localStore } from "./local";
import { anonClient, serviceClient, sessionClient, supabaseConfigured, supabaseStore, withSeedFallback } from "./supabase";
import type { Store } from "./types";

export type { Store };

export const storeMode: "supabase" | "local" = supabaseConfigured ? "supabase" : "local";

const publicStore = cache((): Store => (supabaseConfigured ? withSeedFallback(supabaseStore(anonClient())) : localStore));

/** Callers must have passed requireAdmin() first. */
export const adminStore = async (): Promise<Store> => (supabaseConfigured ? supabaseStore(await sessionClient()) : localStore);

/** Write access for filing a visitor's inquiry. */
export const inquiryStore = (): Store => (supabaseConfigured ? supabaseStore(serviceClient()) : localStore);

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Saved settings over defaults, so fields added in later versions still have a value. */
function merge<T>(base: T, saved: unknown): T {
  if (!isObject(base) || !isObject(saved)) return (saved ?? base) as T;
  const out: Record<string, unknown> = { ...base };
  for (const k of Object.keys(base)) out[k] = merge((base as Record<string, unknown>)[k], saved[k]);
  return out as T;
}
export const withDefaults = (saved: unknown): SiteSettings => merge(defaultSettings, saved);

export const getSettings = cache(async () => withDefaults((await publicStore().get("settings", "site"))?.data));

export const getServices = cache(async () =>
  (await publicStore().list("services")).filter((s) => s.published).sort((a, b) => a.sort - b.sort),
);

export const getNotices = cache(async () =>
  (await publicStore().list("notices"))
    .filter((n) => n.published)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.date.localeCompare(a.date)),
);

export const getReviews = cache(async () =>
  (await publicStore().list("reviews")).filter((r) => r.published).sort((a, b) => b.date.localeCompare(a.date)),
);

export const getGallery = cache(async () =>
  (await publicStore().list("gallery")).filter((g) => g.published).sort((a, b) => a.sort - b.sort),
);
