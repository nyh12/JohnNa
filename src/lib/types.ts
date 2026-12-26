export type Locale = "ko" | "en";
/** Text held in both site languages. */
export type L = { ko: string; en: string };
export type LList = { ko: string[]; en: string[] };

export type Service = {
  /** Also the URL slug: /services/{id} */
  id: string;
  sort: number;
  published: boolean;
  image: string;
  /** Display name, always in English capitals on the cards. */
  name: string;
  title: L;
  summary: L;
  description: L;
  features: LList;
  /** Conditions the visitor must know (age, licences, scope). */
  notice: L;
};

export type Notice = {
  id: string;
  date: string;
  pinned: boolean;
  published: boolean;
  title: L;
  body: L;
};

export type Review = {
  id: string;
  nickname: string;
  rating: number;
  body: string;
  date: string;
  published: boolean;
};

export const GALLERY_CATEGORIES = ["casino", "hotel", "transportation", "golf", "restaurant", "lounge"] as const;
export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];

export type GalleryItem = {
  id: string;
  sort: number;
  published: boolean;
  category: GalleryCategory;
  image: string;
  alt: L;
};

export const INQUIRY_STATUSES = ["new", "in_progress", "done"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export type Inquiry = {
  id: string;
  created_at: string;
  locale: Locale;
  name: string;
  nationality: string;
  phone: string;
  kakao: string;
  telegram: string;
  email: string;
  service: string;
  arrival: string | null;
  departure: string | null;
  guests: number | null;
  message: string;
  consent_at: string;
  status: InquiryStatus;
  memo: string;
};

export type TitledText = { title: L; body: L };
export type TeamMember = { name: L; role: L; body: L; image: string };

export type SiteSettings = {
  brand: { wordmark: string; name: L; description: L };
  hero: { title: string; line: string; body: L; image: string };
  about: { heading: L; body: L; philosophy: L; image: string; steps: TitledText[]; team: TeamMember[] };
  benefits: { image: string; items: { name: string; body: L }[] };
  contact: {
    phone: string;
    email: string;
    kakaoUrl: string;
    telegramUrl: string;
    hours: L;
    area: L;
    address: L;
  };
  legal: { operator: string; registration: string; privacyOfficer: string; retentionMonths: number };
  seo: { title: L; description: L; image: string };
  /** Shows "images are concept visuals" under the gallery until real photos are uploaded. */
  conceptImages: boolean;
};

export type Tables = {
  settings: { id: string; data: SiteSettings };
  services: Service;
  notices: Notice;
  reviews: Review;
  gallery: GalleryItem;
  inquiries: Inquiry;
};
export type TableName = keyof Tables;
