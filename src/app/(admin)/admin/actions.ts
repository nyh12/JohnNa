"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { editable, isEditable, parseFields, settingsGroups } from "@/lib/admin/fields";
import { readImage } from "@/lib/admin/image";
import { requireAdmin, signIn, signOut } from "@/lib/auth";
import { allow, clientIp } from "@/lib/rate-limit";
import { retentionCutoff } from "@/lib/admin/labels";
import { adminStore, withDefaults } from "@/lib/store";
import { CONTENT_TABLES, seed } from "@/lib/store/seed";
import { INQUIRY_STATUSES, type InquiryStatus, type SiteSettings, type Tables } from "@/lib/types";

export type FormState = { ok?: boolean; message?: string; errors?: Record<string, string> };

const refreshSite = () => revalidatePath("/", "layout");
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export async function login(_prev: FormState, form: FormData): Promise<FormState> {
  if (!allow(`login:${await clientIp()}`, 8, 15 * 60_000)) return { message: "시도 횟수를 넘었습니다. 15분 뒤에 다시 시도해 주세요." };
  if (!(await signIn(String(form.get("email") ?? ""), String(form.get("password") ?? "")))) return { message: "로그인 정보가 맞지 않습니다." };
  redirect("/admin");
}

export async function logout() {
  await signOut();
  redirect("/admin/login");
}

const failed = (e: unknown): FormState => {
  console.error("Admin save failed:", e);
  return { message: "저장하지 못했습니다. 잠시 후 다시 시도해 주세요." };
};

/** `id` is null when creating. */
export async function saveRecord(table: string, id: string | null, _prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  if (!isEditable(table)) return { message: "수정할 수 없는 항목입니다." };
  const { data, errors } = parseFields(editable[table].groups, form);
  // A saved record keeps its address, whatever the form says.
  if (id) {
    data.id = id;
    delete errors.id;
  }
  if (Object.keys(errors).length) return { message: "표시된 항목을 확인해 주세요.", errors };
  data.id ??= crypto.randomUUID();
  try {
    const store = await adminStore();
    if (!id && (await store.get(table, data.id as string))) return { message: "표시된 항목을 확인해 주세요.", errors: { id: "이미 사용 중인 주소입니다." } };
    await store.put(table, data as Tables[typeof table]);
  } catch (e) {
    return failed(e);
  }
  refreshSite();
  if (!id) redirect(`/admin/${table}?saved=1`);
  return { ok: true, message: "저장했습니다." };
}

export async function deleteRecord(table: string, id: string) {
  await requireAdmin();
  if (!isEditable(table)) return;
  await (await adminStore()).remove(table, id);
  refreshSite();
  redirect(`/admin/${table}?deleted=1`);
}

export async function saveSettings(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { data, errors } = parseFields(settingsGroups, form);
  if (Object.keys(errors).length) return { message: "표시된 항목을 확인해 주세요.", errors };
  try {
    await (await adminStore()).put("settings", { id: "site", data: data as unknown as SiteSettings });
  } catch (e) {
    return failed(e);
  }
  refreshSite();
  return { ok: true, message: "저장했습니다." };
}

export async function uploadImage(form: FormData): Promise<{ url?: string; error?: string }> {
  await requireAdmin();
  const image = await readImage(form.get("file"));
  if ("error" in image) return image;
  try {
    return { url: await (await adminStore()).putImage(image.name, image.type, image.bytes) };
  } catch (e) {
    console.error("Upload failed:", e);
    return { error: "이미지를 저장하지 못했습니다." };
  }
}

export async function updateInquiry(id: string, _prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const status = String(form.get("status")) as InquiryStatus;
  if (!UUID.test(id) || !INQUIRY_STATUSES.includes(status)) return { message: "표시된 항목을 확인해 주세요." };
  try {
    const store = await adminStore();
    const inquiry = await store.get("inquiries", id);
    if (!inquiry) return { message: "이미 삭제된 문의입니다." };
    await store.put("inquiries", { ...inquiry, status, memo: String(form.get("memo") ?? "").slice(0, 5000) });
  } catch (e) {
    return failed(e);
  }
  revalidatePath("/admin", "layout");
  return { ok: true, message: "저장했습니다." };
}

export async function deleteInquiry(id: string) {
  await requireAdmin();
  if (UUID.test(id)) await (await adminStore()).remove("inquiries", id);
  revalidatePath("/admin", "layout");
  redirect("/admin/inquiries?deleted=1");
}

/** Deletes inquiries older than the retention period promised in the privacy policy. */
export async function deleteExpired() {
  await requireAdmin();
  const store = await adminStore();
  const cutoff = retentionCutoff(withDefaults((await store.get("settings", "site"))?.data).legal.retentionMonths);
  for (const q of await store.list("inquiries")) if (q.created_at < cutoff) await store.remove("inquiries", q.id);
  revalidatePath("/admin", "layout");
}

/** Copies the built-in content into an empty database so that it can be edited. */
export async function loadDefaults() {
  await requireAdmin();
  const store = await adminStore();
  if (await store.get("settings", "site")) return;
  // Settings go last: their presence is what marks the database as ready.
  for (const table of CONTENT_TABLES) for (const row of seed[table]) await store.put(table, row);
  refreshSite();
}
