import type { GalleryCategory, InquiryStatus } from "@/lib/types";

export const dictionaryCategories: Record<GalleryCategory, string> = {
  casino: "카지노",
  hotel: "호텔",
  transportation: "교통",
  golf: "골프",
  restaurant: "레스토랑",
  lounge: "VIP 라운지",
};
export const statusLabels: Record<InquiryStatus, string> = { new: "새 문의", in_progress: "상담 중", done: "완료" };

export const dateTime = (iso: string) =>
  new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Seoul" }).format(new Date(iso));

/** Inquiries received before this moment are past the retention period. */
export function retentionCutoff(months: number): string {
  const d = new Date();
  d.setUTCMonth(d.getUTCMonth() - months);
  return d.toISOString();
}
