import type { SiteSettings } from "@/lib/types";

/**
 * Default site content. Everything here can be changed in /admin/settings;
 * the values below are what the site shows before anyone does.
 *
 * Contact channels are intentionally empty: a button whose channel is not set
 * leads to the inquiry form instead of a made-up number.
 */
export const defaultSettings: SiteSettings = {
  brand: {
    wordmark: "THE CONCIERGE",
    name: { ko: "더 컨시어지", en: "The Concierge" },
    description: {
      ko: "필리핀 클락과 앙헬레스를 방문하는 고객을 위한 VIP 컨시어지입니다. 숙박과 이동, 골프와 식사까지 한 명의 담당자가 준비합니다.",
      en: "A VIP concierge for guests visiting Clark and Angeles in the Philippines. One dedicated contact arranges your stay, transfers, golf and dining.",
    },
  },
  hero: {
    title: "Your Premium VIP Experience",
    line: "Beyond Hospitality, Beyond Expectations.",
    body: {
      ko: "카지노부터 호텔, 교통, 골프까지\n고객의 모든 일정을 위한 프리미엄 VIP 컨시어지 서비스를 제공합니다.",
      en: "From casino visits and hotels to transfers and golf,\na premium concierge service for every part of your itinerary.",
    },
    image: "/images/hero.jpg",
  },
  about: {
    heading: { ko: "도착하기 전에,\n이미 준비되어 있습니다", en: "Ready before\nyou arrive" },
    body: {
      ko: "낯선 도시에서의 일정은 예약 하나, 차량 한 대가 어긋나는 순간 흐트러집니다. 저희는 예약을 대신 눌러 드리는 곳이 아니라, 일정 전체를 책임지고 맞추는 곳입니다.\n\n처음 상담한 담당자가 귀국하시는 날까지 함께합니다. 같은 설명을 두 번 하실 필요가 없고, 일정이 바뀌면 호텔과 차량, 티타임이 한 번에 조정됩니다.\n\n할 수 있는 것과 할 수 없는 것을 먼저 말씀드립니다. 비용과 조건은 확정 전에 안내하고, 확인되지 않은 혜택은 약속하지 않습니다.",
      en: "In an unfamiliar city, a single missed booking can unravel a whole trip. We do more than place reservations for you. We take responsibility for making the entire itinerary fit together.\n\nThe person you first speak with stays with you until you fly home. You never explain yourself twice, and when plans change, the hotel, car and tee time move together.\n\nWe tell you first what we can and cannot do. Costs and conditions are shared before anything is confirmed, and we never promise a benefit we have not verified.",
    },
    philosophy: {
      ko: "좋은 컨시어지는 눈에 띄지 않습니다.\n고객은 다만, 모든 것이 제시간에 있었다고 기억합니다.",
      en: "A good concierge goes unnoticed.\nYou simply remember that everything was on time.",
    },
    image: "/images/bell.jpg",
    steps: [
      {
        title: { ko: "상담", en: "Consult" },
        body: { ko: "방문 목적과 인원, 선호하시는 것과 피하고 싶은 것까지 듣습니다.", en: "We listen: purpose, party size, what you enjoy and what you would rather avoid." },
      },
      {
        title: { ko: "일정 설계", en: "Plan" },
        body: { ko: "숙박, 이동, 식사, 여가를 한 장의 일정표로 정리하고 비용을 확인받습니다.", en: "Stay, transfers, dining and leisure on one page, with costs for your approval." },
      },
      {
        title: { ko: "현지 지원", en: "On the ground" },
        body: { ko: "도착부터 출국까지 담당자가 연락 창구가 되어 변경 사항을 조율합니다.", en: "From landing to departure, your contact handles every change." },
      },
      {
        title: { ko: "다음 방문", en: "Next visit" },
        body: { ko: "동의하신 범위에서만 선호를 기록해, 다음 일정을 더 짧은 대화로 준비합니다.", en: "With your consent only, we note your preferences so the next trip takes a shorter conversation." },
      },
    ],
    team: [
      {
        name: { ko: "", en: "" },
        role: { ko: "대표", en: "Director" },
        body: { ko: "서비스 기준을 정하고 VIP 고객의 전체 일정을 최종 확인합니다.", en: "Sets the service standard and signs off every VIP itinerary." },
        image: "",
      },
      {
        name: { ko: "", en: "" },
        role: { ko: "VIP 상담 매니저", en: "VIP Relations Manager" },
        body: { ko: "첫 문의부터 일정 확정까지, 한국어와 영어로 상담합니다.", en: "Your contact from first inquiry to confirmation, in Korean and English." },
        image: "",
      },
      {
        name: { ko: "", en: "" },
        role: { ko: "현지 컨시어지", en: "Local Concierge" },
        body: { ko: "클락과 앙헬레스 현지에서 차량, 체크인, 예약을 조율합니다.", en: "Coordinates cars, check-in and reservations on the ground in Clark and Angeles." },
        image: "",
      },
    ],
  },
  benefits: {
    image: "/images/lounge.jpg",
    items: [
      { name: "Professional Management", body: { ko: "예약과 이동, 변경 이력을 한곳에서 관리해 빠뜨리는 일이 없도록 합니다.", en: "Bookings, transfers and changes are tracked in one place, so nothing slips." } },
      { name: "Personalized VIP Service", body: { ko: "정해진 상품을 권하지 않습니다. 인원과 취향에 맞춰 일정을 새로 짭니다.", en: "No fixed packages pushed on you. Each itinerary is built around your party and your taste." } },
      { name: "Fast & Reliable Response", body: { ko: "문의를 남기신 순서대로 담당자가 직접 확인하고 회신합니다.", en: "A real person reads every inquiry in order and replies directly." } },
      { name: "One-Stop Concierge", body: { ko: "호텔, 차량, 골프, 식사를 각각 연락하실 필요 없이 창구는 하나입니다.", en: "Hotel, car, golf and dining through a single point of contact." } },
    ],
  },
  contact: {
    phone: "",
    email: "",
    kakaoUrl: "",
    telegramUrl: "",
    hours: { ko: "문의 양식은 24시간 접수합니다", en: "The inquiry form is open 24 hours" },
    area: { ko: "필리핀 클락 · 앙헬레스", en: "Clark & Angeles, Philippines" },
    address: { ko: "", en: "" },
  },
  legal: { operator: "", registration: "", privacyOfficer: "", retentionMonths: 12 },
  seo: {
    title: { ko: "더 컨시어지 | 클락 · 앙헬레스 VIP 컨시어지", en: "The Concierge | VIP Concierge in Clark & Angeles" },
    description: {
      ko: "필리핀 클락·앙헬레스 방문객을 위한 VIP 컨시어지. 호텔, 공항 픽업과 전용 차량, 골프 예약, 카지노 방문 안내까지 한 명의 담당자가 준비합니다.",
      en: "VIP concierge for visitors to Clark and Angeles, Philippines. Hotels, airport transfers, private cars, golf and casino visit guidance through one dedicated contact.",
    },
    image: "/images/og.jpg",
  },
  conceptImages: true,
};
