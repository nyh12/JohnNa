import type { Notice } from "@/lib/types";

/** Policy notices only. News must be written by the operator in /admin/notices. */
export const defaultNotices: Notice[] = [
  {
    id: "entry-requirements",
    date: "2026-12-26",
    pinned: true,
    published: true,
    title: { ko: "카지노 입장 연령과 신분증 안내", en: "Casino entry age and identification" },
    body: {
      ko: "필리핀의 허가 카지노는 만 21세 이상만 입장할 수 있습니다. 입장 시 여권 원본 등 사진이 있는 신분증을 요구할 수 있으니 반드시 지참해 주세요.\n\n드레스 코드와 촬영 제한은 시설마다 다릅니다. 방문하실 곳이 정해지면 담당자가 해당 시설의 규정을 안내해 드립니다.",
      en: "Licensed casinos in the Philippines admit guests aged 21 and over. Photo identification such as your original passport may be required, so please carry it with you.\n\nDress codes and photography rules differ by venue. Once your plans are set, your contact will explain the rules that apply.",
    },
  },
  {
    id: "impersonation",
    date: "2026-12-26",
    pinned: false,
    published: true,
    title: { ko: "사칭 상담에 주의해 주세요", en: "Beware of impersonation" },
    body: {
      ko: "상담은 이 홈페이지에 표시된 연락처와 문의 양식으로만 진행합니다. 다른 계정에서 저희 이름으로 연락을 받으셨다면 응하지 마시고 문의 양식으로 알려 주세요.\n\n저희는 상담 과정에서 계좌 비밀번호나 카드 정보, 여권 사본을 메신저로 요구하지 않습니다.",
      en: "We only consult through the contact details and inquiry form shown on this website. If another account contacts you in our name, please do not respond and let us know through the form.\n\nWe never ask for bank passwords, card details or passport copies over a messenger.",
    },
  },
  {
    id: "responsible-gaming",
    date: "2026-12-26",
    pinned: false,
    published: true,
    title: { ko: "책임 있는 게임 이용 안내", en: "Responsible gaming" },
    body: {
      ko: "카지노는 여가의 한 부분일 때 즐겁습니다. 방문 전에 시간과 금액의 한도를 정하고, 잃은 금액을 되찾으려 게임을 이어 가지 마세요.\n\n조절이 어렵다고 느끼신다면 한국도박문제예방치유원 상담전화 1336에서 24시간 무료로 도움을 받으실 수 있습니다.",
      en: "A casino visit is best kept as one part of a holiday. Set limits on time and money before you go, and never chase losses.\n\nIf you find it hard to stay in control, free help is available around the clock in Korea on 1336, the Korea Problem Gambling Agency helpline.",
    },
  },
];
