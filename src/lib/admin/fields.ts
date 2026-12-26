import { z } from "zod";
import { dictionaryCategories } from "./labels";
import { GALLERY_CATEGORIES } from "@/lib/types";

/**
 * One description per editable field drives the admin form, the parsing of what
 * it submits and its validation. To make something editable, add it here.
 */
export type FieldType = "text" | "area" | "lines" | "number" | "date" | "bool" | "image" | "select" | "url" | "email" | "slug";
export type Field = {
  /** Dotted path in the record. Numeric parts index arrays. */
  path: string;
  label: string;
  type: FieldType;
  required?: boolean;
  hint?: string;
  options?: [value: string, label: string][];
  min?: number;
  max?: number;
  half?: boolean;
};
export type Group = { title: string; hint?: string; fields: Field[] };

const both = (path: string, label: string, type: "text" | "area" | "lines" = "text", required = false, hint?: string): Field[] => [
  { path: `${path}.ko`, label: `${label} (한국어)`, type, required, hint, half: true },
  { path: `${path}.en`, label: `${label} (영어)`, type, half: true },
];
const published: Field = { path: "published", label: "홈페이지에 공개", type: "bool" };
const sort: Field = { path: "sort", label: "표시 순서", type: "number", min: 0, max: 9999, half: true, required: true, hint: "작은 숫자가 먼저 나옵니다." };

export const editable = {
  services: {
    title: "서비스",
    groups: [
      {
        title: "기본 정보",
        fields: [
          { path: "id", label: "페이지 주소", type: "slug", required: true, half: true, hint: "영문 소문자, 숫자, 하이픈. /services/주소 로 쓰이며 저장 후에는 바꿀 수 없습니다." },
          sort,
          { path: "name", label: "영문 서비스명", type: "text", required: true },
          ...both("title", "서비스명", "text", true),
          { path: "image", label: "대표 이미지", type: "image", required: true },
          published,
        ],
      },
      {
        title: "소개",
        fields: [...both("summary", "카드 소개", "area", true), ...both("description", "상세 설명", "area", true), ...both("features", "제공 내용", "lines", false, "한 줄에 하나씩 적습니다."), ...both("notice", "이용 전 확인 사항", "area")],
      },
    ] as Group[],
  },
  notices: {
    title: "공지사항",
    groups: [
      {
        title: "공지 내용",
        fields: [
          { path: "date", label: "작성 날짜", type: "date", required: true, half: true },
          ...both("title", "제목", "text", true),
          ...both("body", "내용", "area", true),
          { path: "pinned", label: "중요 공지로 맨 위에 고정", type: "bool" },
          published,
        ],
      },
    ] as Group[],
  },
  reviews: {
    title: "고객 리뷰",
    groups: [
      {
        title: "리뷰 내용",
        hint: "실제로 이용한 고객이 작성하고 게재에 동의한 리뷰만 등록해 주세요.",
        fields: [
          { path: "nickname", label: "고객 닉네임", type: "text", required: true, half: true },
          { path: "date", label: "작성 날짜", type: "date", required: true, half: true },
          { path: "rating", label: "별점", type: "select", required: true, half: true, options: [["5", "5점"], ["4", "4점"], ["3", "3점"], ["2", "2점"], ["1", "1점"]] },
          { path: "body", label: "리뷰 내용", type: "area", required: true },
          published,
        ],
      },
    ] as Group[],
  },
  gallery: {
    title: "갤러리",
    groups: [
      {
        title: "이미지",
        fields: [
          { path: "category", label: "분류", type: "select", required: true, half: true, options: GALLERY_CATEGORIES.map((c) => [c, dictionaryCategories[c]]) },
          sort,
          { path: "image", label: "이미지", type: "image", required: true },
          ...both("alt", "이미지 설명", "text", true, "화면을 볼 수 없는 분과 검색 엔진에 전달됩니다."),
          published,
        ],
      },
    ] as Group[],
  },
};
export type EditableTable = keyof typeof editable;
export const isEditable = (t: string): t is EditableTable => Object.hasOwn(editable, t);

const nth = <T,>(n: number, make: (i: number) => T[]) => Array.from({ length: n }, (_, i) => make(i)).flat();

export const settingsGroups: Group[] = [
  {
    title: "연락처와 상담 채널",
    hint: "비워 둔 채널의 버튼은 문의 양식으로 연결됩니다.",
    fields: [
      { path: "contact.kakaoUrl", label: "카카오톡 상담 주소", type: "url", half: true, hint: "예: https://pf.kakao.com/_xxxx/chat" },
      { path: "contact.telegramUrl", label: "텔레그램 상담 주소", type: "url", half: true, hint: "예: https://t.me/아이디" },
      { path: "contact.phone", label: "전화번호", type: "text", half: true, hint: "국가 번호를 포함해 주세요. 예: +63 917 000 0000" },
      { path: "contact.email", label: "이메일", type: "email", half: true },
      ...both("contact.hours", "상담 시간"),
      ...both("contact.area", "운영 지역"),
      ...both("contact.address", "주소", "area"),
    ],
  },
  { title: "브랜드", fields: [{ path: "brand.wordmark", label: "로고 문구", type: "text", required: true, half: true }, ...both("brand.name", "브랜드 이름", "text", true), ...both("brand.description", "회사 소개", "area", true)] },
  {
    title: "첫 화면",
    fields: [{ path: "hero.title", label: "슬로건", type: "text", required: true, half: true }, { path: "hero.line", label: "보조 문구", type: "text", half: true }, ...both("hero.body", "소개", "area", true), { path: "hero.image", label: "배경 이미지", type: "image", required: true, hint: "가로 2400px 이상, 왼쪽이 어두운 사진이 어울립니다." }],
  },
  { title: "회사 소개", fields: [...both("about.heading", "제목", "area", true), ...both("about.body", "본문", "area", true, "빈 줄로 문단을 나눕니다."), ...both("about.philosophy", "운영 철학", "area"), { path: "about.image", label: "이미지", type: "image", required: true }] },
  { title: "VIP 고객 관리 방식", fields: nth(4, (i) => [...both(`about.steps.${i}.title`, `${i + 1}단계 이름`, "text", true), ...both(`about.steps.${i}.body`, `${i + 1}단계 설명`, "area", true)]) },
  {
    title: "담당자 소개",
    hint: "직책을 비우면 화면에 나오지 않습니다. 사진은 본인의 동의를 받은 것만 사용해 주세요.",
    fields: nth(3, (i) => [...both(`about.team.${i}.role`, `담당자 ${i + 1} 직책`), ...both(`about.team.${i}.name`, `담당자 ${i + 1} 이름`), ...both(`about.team.${i}.body`, `담당자 ${i + 1} 소개`, "area"), { path: `about.team.${i}.image`, label: `담당자 ${i + 1} 사진`, type: "image" }]),
  },
  {
    title: "선택해야 하는 이유",
    fields: [{ path: "benefits.image", label: "배경 이미지", type: "image", required: true }, ...nth(4, (i): Field[] => [{ path: `benefits.items.${i}.name`, label: `장점 ${i + 1} 영문 제목`, type: "text", required: true }, ...both(`benefits.items.${i}.body`, `장점 ${i + 1} 설명`, "area", true)])],
  },
  {
    title: "사업자 정보와 개인정보",
    hint: "개인정보처리방침과 이용약관, 하단 정보에 표시됩니다.",
    fields: [
      { path: "legal.operator", label: "상호(운영 법인)", type: "text", half: true },
      { path: "legal.registration", label: "사업자등록·인허가 번호", type: "text", half: true },
      { path: "legal.privacyOfficer", label: "개인정보 보호책임자", type: "text", half: true },
      { path: "legal.retentionMonths", label: "문의 보관 기간(개월)", type: "number", min: 1, max: 60, required: true, half: true },
    ],
  },
  { title: "검색 노출과 공유", fields: [...both("seo.title", "검색 제목", "text", true), ...both("seo.description", "검색 설명", "area", true), { path: "seo.image", label: "공유 이미지", type: "image", required: true, hint: "1200 × 630px" }, { path: "conceptImages", label: "갤러리에 ‘콘셉트 이미지’ 안내 표시 (실제 사진으로 모두 바꾼 뒤 끄세요)", type: "bool" }] },
];

/** Only this site's files and the connected storage: next/image refuses to render any other host. */
const isImage = (v: string) => {
  const storage = process.env.SUPABASE_URL && new URL("/storage/v1/object/public/media/", process.env.SUPABASE_URL).href;
  const path = storage && v.startsWith(storage) ? v.slice(storage.length) : /^\/(images|media)\/(.+)$/.exec(v)?.[2];
  return Boolean(path && /^[\w.-]+(\/[\w.-]+)*$/.test(path) && !path.includes(".."));
};
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function schemaFor(f: Field): z.ZodType<unknown> {
  const base = z.string().trim().max(f.type === "area" || f.type === "lines" ? 10_000 : 500, "너무 깁니다.");
  const req = f.required ? base.min(1, "필수 항목입니다.") : base;
  const format = (ok: (v: string) => boolean, message: string) => req.refine((v) => v === "" || ok(v), message);
  switch (f.type) {
    case "bool":
      return z.string().transform((v) => v === "on");
    case "number":
      return format((v) => /^\d+$/.test(v) && Number(v) >= (f.min ?? 0) && Number(v) <= (f.max ?? 1e9), `${f.min ?? 0}에서 ${f.max} 사이의 숫자를 입력해 주세요.`).transform(Number);
    case "select":
      return format((v) => f.options!.some(([o]) => o === v), "목록에서 선택해 주세요.").transform((v) => (/^\d+$/.test(v) ? Number(v) : v));
    case "date":
      return format((v) => DATE.test(v) && !Number.isNaN(Date.parse(v)), "날짜를 확인해 주세요.");
    case "url":
      return format((v) => /^https:\/\/[^\s]+$/i.test(v), "https:// 로 시작하는 주소를 입력해 주세요.");
    case "email":
      return format((v) => z.email().safeParse(v).success, "이메일 주소를 확인해 주세요.");
    case "slug":
      return format((v) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v) && v.length <= 60 && v !== "new", "영문 소문자, 숫자, 하이픈만 쓸 수 있습니다.");
    case "image":
      return format(isImage, "이미지를 다시 올려 주세요.");
    case "lines":
      return req.transform((v) => v.split("\n").map((l) => l.trim()).filter(Boolean));
    default:
      return req;
  }
}

/** Builds the record from the form, or returns a message per invalid field. */
export function parseFields(groups: Group[], form: FormData): { data: Record<string, unknown>; errors: Record<string, string> } {
  const data: Record<string, unknown> = {};
  const errors: Record<string, string> = {};
  for (const f of groups.flatMap((g) => g.fields)) {
    // Browsers submit CRLF line breaks.
    const result = schemaFor(f).safeParse(String(form.get(f.path) ?? "").replace(/\r\n/g, "\n"));
    if (!result.success) {
      errors[f.path] = result.error.issues[0].message;
      continue;
    }
    const keys = f.path.split(".");
    let node = data as Record<string, unknown>;
    keys.slice(0, -1).forEach((k, i) => {
      node[k] ??= /^\d+$/.test(keys[i + 1]) ? [] : {};
      node = node[k] as Record<string, unknown>;
    });
    node[keys[keys.length - 1]] = result.data;
  }
  return { data, errors };
}

/** Current value of a field as form text. */
export function fieldValue(record: unknown, f: Field): string {
  const v = f.path.split(".").reduce<unknown>((n, k) => (n as Record<string, unknown> | undefined)?.[k], record);
  if (v === undefined || v === null) return "";
  if (Array.isArray(v)) return v.join("\n");
  if (typeof v === "boolean") return v ? "on" : "";
  return String(v);
}

