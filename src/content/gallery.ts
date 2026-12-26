import type { GalleryItem } from "@/lib/types";

const rows: [string, GalleryItem["category"], string, string, string][] = [
  ["g-lounge-1", "lounge", "lounge", "간접 조명이 비추는 VIP 라운지와 소파", "VIP lounge with sofas under concealed lighting"],
  ["g-casino-1", "casino", "casino", "테이블 위에 쌓인 카지노 칩", "Stacks of casino chips on the table"],
  ["g-hotel-1", "hotel", "hotel", "도시 야경이 보이는 호텔 스위트", "Hotel suite overlooking the city at night"],
  ["g-transport-1", "transportation", "transport", "호텔 입구에 대기 중인 검은색 세단", "Black saloon waiting at a hotel entrance"],
  ["g-golf-1", "golf", "putting", "해 질 녘 그린 위의 골프공과 홀컵", "Golf ball beside the cup at dusk"],
  ["g-restaurant-1", "restaurant", "dining", "촛불과 와인이 놓인 저녁 테이블", "Dinner table with candles and wine"],
  ["g-casino-2", "casino", "roulette", "금장 장식의 룰렛 휠", "Roulette wheel with gold fittings"],
  ["g-hotel-2", "hotel", "pool", "야자수와 물에 비친 호텔 야경", "Hotel facade and palms reflected in the pool"],
  ["g-restaurant-2", "restaurant", "bar", "대리석 바 위의 위스키 글라스", "Whisky glasses on a marble bar"],
  ["g-transport-2", "transportation", "road", "해 질 녘 고속도로의 불빛 궤적", "Light trails on the highway at dusk"],
  ["g-golf-2", "golf", "golf", "석양 아래 티 위의 골프공", "Golf ball on a tee at sunset"],
  ["g-lounge-2", "lounge", "hero", "금빛 아치가 이어지는 라운지 복도", "Lounge corridor of repeating gilded arches"],
];

export const defaultGallery: GalleryItem[] = rows.map(([id, category, file, ko, en], i) => ({
  id,
  category,
  image: `/images/${file}.jpg`,
  alt: { ko, en },
  sort: i + 1,
  published: true,
}));
