import { defaultGallery } from "@/content/gallery";
import { defaultNotices } from "@/content/notices";
import { defaultServices } from "@/content/services";
import { defaultSettings } from "@/content/settings";
import type { TableName, Tables } from "../types";

/** Content shown before the operator saves anything. Reviews and inquiries always start empty. */
export const seed: { [T in TableName]: Tables[T][] } = {
  settings: [{ id: "site", data: defaultSettings }],
  services: defaultServices,
  notices: defaultNotices,
  gallery: defaultGallery,
  reviews: [],
  inquiries: [],
};

export const CONTENT_TABLES = ["services", "notices", "gallery", "settings"] as const;
