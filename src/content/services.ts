import type { Service } from "@/lib/types";

const s = (v: Omit<Service, "published">): Service => ({ published: true, ...v });

export const defaultServices: Service[] = [
  s({
    id: "casino-vip",
    sort: 1,
    image: "/images/casino.jpg",
    name: "Casino VIP",
    title: { ko: "카지노 VIP 안내", en: "Casino VIP guidance" },
    summary: { ko: "정식 허가를 받은 카지노의 방문 절차와 VIP 라운지 이용을 안내합니다.", en: "Guidance on visiting licensed casinos and using their VIP lounges." },
    description: {
      ko: "처음 방문하시는 분도 당황하지 않도록 입장 요건과 드레스 코드, 멤버십 등록, 라운지 이용 방법을 미리 설명해 드립니다. 방문 당일에는 이동과 식사, 숙박 일정이 끊기지 않도록 담당자가 함께 조율합니다.\n\n저희는 카지노 운영사가 아니며 게임이나 베팅에 관여하지 않습니다. 이용 조건과 혜택은 각 카지노의 공식 규정을 따릅니다.",
      en: "Entry requirements, dress code, membership registration and lounge etiquette, explained before you go. On the day, your contact keeps transport, dining and accommodation in step.\n\nWe do not operate a casino and take no part in gaming or betting. Terms and benefits follow each casino's official rules.",
    },
    features: {
      ko: ["입장 요건과 필요 서류 사전 안내", "VIP 라운지·멤버십 절차 설명", "방문 시간에 맞춘 차량과 식사 조율", "한국어 상담"],
      en: ["Entry requirements and documents explained in advance", "VIP lounge and membership procedures", "Transport and dining timed to your visit", "Support in Korean and English"],
    },
    notice: {
      ko: "만 21세 이상만 입장할 수 있으며 신분증(여권) 확인이 필요합니다. 필리핀 정부의 허가를 받은 시설만 안내합니다. 게임 결과나 수익은 어떤 경우에도 보장되지 않습니다. 대한민국 국민은 해외에서의 도박에도 국내 형법이 적용될 수 있습니다.",
      en: "Guests must be 21 or older and present a passport. We only refer guests to venues licensed by the Philippine government. No outcome or return is ever guaranteed. Korean nationals may be subject to Korean criminal law for gambling abroad.",
    },
  }),
  s({
    id: "hotel",
    sort: 2,
    image: "/images/hotel.jpg",
    name: "Hotel & Accommodation",
    title: { ko: "호텔 · 숙박", en: "Hotels and stays" },
    summary: { ko: "객실 등급과 위치, 동선까지 고려해 머무실 곳을 준비합니다.", en: "A stay chosen for room class, location and the rest of your plans." },
    description: {
      ko: "같은 호텔이라도 층과 방향, 연결 객실 여부에 따라 머무는 경험이 달라집니다. 일정과 동행 인원을 듣고 적합한 호텔과 객실을 비교해 제안드립니다.\n\n이른 체크인, 늦은 체크아웃, 기념일 준비 같은 요청은 호텔에 미리 전달하고 가능 여부를 확인해 알려 드립니다.",
      en: "Floor, view and connecting rooms can change a stay even within one hotel. We listen to your schedule and party, then compare suitable hotels and rooms with you.\n\nEarly check-in, late check-out or a celebration: we pass requests to the hotel ahead of time and confirm what is possible.",
    },
    features: {
      ko: ["호텔·객실 비교 제안", "스위트 및 연결 객실 요청", "이른 체크인·늦은 체크아웃 협의", "투숙 중 요청 사항 전달"],
      en: ["Side-by-side hotel and room proposals", "Suites and connecting room requests", "Early check-in and late check-out requests", "In-stay requests relayed for you"],
    },
    notice: { ko: "객실 요금과 취소 규정은 호텔과 시기에 따라 다르며, 확정 전에 안내해 드립니다.", en: "Rates and cancellation terms vary by hotel and season, and are shared before you confirm." },
  }),
  s({
    id: "transportation",
    sort: 3,
    image: "/images/transport.jpg",
    name: "Transportation",
    title: { ko: "공항 픽업 · 전용 차량", en: "Transfers and private cars" },
    summary: { ko: "공항 도착부터 귀국까지, 일정에 맞춘 차량이 기다립니다.", en: "A car timed to your plans, from arrival to departure." },
    description: {
      ko: "항공편 도착 시각을 확인해 픽업 시간을 맞춥니다. 클락 국제공항과 마닐라 공항에서 숙소까지, 그리고 클락과 앙헬레스 지역 안의 이동을 전용 차량으로 지원합니다.\n\n골프 장비나 단체 인원처럼 준비가 필요한 경우 미리 말씀해 주시면 알맞은 차종으로 배차합니다.",
      en: "We follow your flight and adjust pick-up to the actual arrival. Private cars cover transfers from Clark and Manila airports, and travel within Clark and Angeles.\n\nTell us about golf bags or a larger group and we will arrange a suitable vehicle.",
    },
    features: {
      ko: ["공항 픽업 및 드롭", "기사 포함 전용 차량", "클락·앙헬레스 지역 이동", "단체 및 골프 장비 차량 상담"],
      en: ["Airport pick-up and drop-off", "Private car with driver", "Travel within Clark and Angeles", "Vehicles for groups and golf equipment"],
    },
    notice: { ko: "차종과 요금은 인원, 구간, 시간대에 따라 달라집니다.", en: "Vehicle type and price depend on party size, route and time." },
  }),
  s({
    id: "currency-exchange",
    sort: 4,
    image: "/images/exchange.jpg",
    name: "Currency Exchange",
    title: { ko: "환전 안내", en: "Currency exchange guidance" },
    summary: { ko: "인허가를 갖춘 환전소만 안내하고, 거래 조건을 미리 설명합니다.", en: "Referrals to licensed money changers only, with terms explained first." },
    description: {
      ko: "현지에서 환전하실 때 필요한 서류와 환율 확인 방법, 수수료 조건을 설명하고 정식 등록된 환전소의 위치를 안내합니다.\n\n저희는 환전 업무를 직접 하지 않으며, 고객의 현금을 보관하거나 대신 송금하지 않습니다.",
      en: "We explain what documents you need, how to check a rate and what fees to expect, then direct you to registered money changers.\n\nWe do not exchange currency ourselves, and never hold or transfer cash on your behalf.",
    },
    features: {
      ko: ["등록 환전소 위치 안내", "환율과 수수료 확인 방법", "필요 서류 안내", "영업시간에 맞춘 차량 연계"],
      en: ["Locations of registered money changers", "How to check rates and fees", "Documents you will need", "Car timed to opening hours"],
    },
    notice: {
      ko: "관련 인허가를 갖춘 업체만 안내합니다. 일정 금액을 넘는 외화를 반출입할 때는 출입국 시 신고해야 하므로 출국 전 관세청 기준을 확인하시기 바랍니다.",
      en: "Only licensed operators are referred. Carrying foreign currency above the legal threshold must be declared at the border; please check current customs rules before you travel.",
    },
  }),
  s({
    id: "golf-leisure",
    sort: 5,
    image: "/images/golf.jpg",
    name: "Golf & Leisure",
    title: { ko: "골프 · 레저", en: "Golf and leisure" },
    summary: { ko: "티타임과 이동, 라운드 이후의 식사까지 하루를 이어 드립니다.", en: "Tee time, transfer and dinner afterwards, joined into one day." },
    description: {
      ko: "핸디캡과 선호하는 코스 분위기, 숙소에서의 거리를 고려해 골프장을 제안합니다. 티타임 예약과 카트, 캐디, 장비 대여를 함께 준비합니다.\n\n동행 중 골프를 치지 않는 분이 계시면 같은 시간대의 관광이나 스파 일정을 따로 마련해 드립니다.",
      en: "Courses are suggested by handicap, setting and distance from your hotel. Tee times, carts, caddies and rental clubs are arranged together.\n\nIf someone in your party does not play, we plan sightseeing or a spa for the same hours.",
    },
    features: {
      ko: ["골프장 추천 및 티타임 예약", "숙박 연계 골프 일정", "장비 대여와 캐디 요청", "비골퍼 동행을 위한 관광 일정"],
      en: ["Course suggestions and tee times", "Golf combined with your stay", "Club rental and caddie requests", "Sightseeing for non-golfers"],
    },
    notice: { ko: "우천이나 골프장 사정으로 일정이 바뀔 수 있으며, 취소 규정은 골프장마다 다릅니다.", en: "Weather and course conditions can change plans. Cancellation terms differ by course." },
  }),
  s({
    id: "entertainment",
    sort: 6,
    image: "/images/dining.jpg",
    name: "Entertainment",
    title: { ko: "다이닝 · 엔터테인먼트", en: "Dining and entertainment" },
    summary: { ko: "레스토랑과 KTV·JTV, 스파까지 저녁 시간을 예약해 드립니다.", en: "Restaurants, KTV and JTV, and spa reservations for your evening." },
    description: {
      ko: "접대와 가족 식사, 가벼운 술자리는 어울리는 장소가 다릅니다. 모임의 성격을 듣고 레스토랑의 자리와 메뉴, 룸 여부를 확인해 예약합니다.\n\nKTV·JTV와 마사지, 스파는 정식으로 영업하는 업소의 예약만 도와드리며, 요금 체계를 미리 설명해 드립니다.",
      en: "A business dinner, a family meal and a relaxed drink call for different rooms. Tell us the occasion and we will check seating, menu and private rooms before booking.\n\nFor KTV, JTV, massage and spa, we only book properly licensed venues and explain the pricing beforehand.",
    },
    features: {
      ko: ["레스토랑 및 프라이빗 룸 예약", "KTV·JTV 예약 안내", "마사지·스파 예약", "요금 체계 사전 설명"],
      en: ["Restaurant and private room bookings", "KTV and JTV reservations", "Massage and spa bookings", "Pricing explained in advance"],
    },
    notice: { ko: "현지 법규를 준수하는 업소의 예약만 안내하며, 불법적인 서비스는 어떤 형태로도 제공하거나 소개하지 않습니다.", en: "We only book venues that comply with local law. Unlawful services of any kind are never offered or referred." },
  }),
  s({
    id: "custom-package",
    sort: 7,
    image: "/images/package.jpg",
    name: "Custom VIP Package",
    title: { ko: "맞춤 VIP 패키지", en: "Custom VIP package" },
    summary: { ko: "단체와 기업 방문까지, 처음부터 끝까지 한 장의 일정으로 설계합니다.", en: "One itinerary from start to finish, for private, group and corporate visits." },
    description: {
      ko: "인원과 기간, 예산, 꼭 넣고 싶은 일정을 알려 주시면 숙박과 이동, 골프, 식사를 묶어 하나의 일정표로 제안드립니다. 필요한 항목만 고르셔도 됩니다.\n\n기업 행사와 단체 방문은 참석자 명단과 차량 배차, 객실 배정을 함께 정리하고, 담당자 한 명이 전체를 관리합니다.",
      en: "Share your party size, dates, budget and must-haves, and we will propose a single itinerary covering stay, transfers, golf and dining. Choose only the parts you need.\n\nFor corporate and group visits we organise attendee lists, vehicles and room allocation, with one person managing the whole.",
    },
    features: {
      ko: ["고객 맞춤 여행 일정", "단체 방문 일정과 배차", "기업 고객 상담", "항목별 비용 제시"],
      en: ["Itineraries built to order", "Group schedules and vehicles", "Corporate consultations", "Itemised costs"],
    },
    notice: { ko: "비용은 구성에 따라 달라지며, 항목별로 확인하신 뒤 확정합니다.", en: "Costs depend on what you include and are confirmed item by item." },
  }),
];
