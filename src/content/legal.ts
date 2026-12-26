import type { L, Locale, SiteSettings } from "@/lib/types";
import { tr } from "@/lib/i18n";

/**
 * Starting drafts for the policy pages. Have them reviewed by a lawyer before launch.
 * Operator name, privacy officer and retention period come from /admin/settings.
 */
export type LegalDoc = { title: L; intro: string; sections: { h: string; p: string }[] };

export function legalDocs(s: SiteSettings, locale: Locale): Record<"privacy" | "terms" | "responsible", LegalDoc> {
  const ko = locale === "ko";
  const who = s.legal.operator || tr(s.brand.name, locale);
  const months = s.legal.retentionMonths;
  const contact = s.contact.email || (ko ? "홈페이지 문의 양식" : "the inquiry form on this website");
  const officer = s.legal.privacyOfficer || (ko ? "운영 책임자" : "the site operator");
  return {
    privacy: {
      title: { ko: "개인정보처리방침", en: "Privacy policy" },
      intro: ko ? `${who}(이하 ‘회사’)는 상담에 필요한 최소한의 개인정보만 수집하고 안전하게 관리합니다.` : `${who} (“we”) collects only the personal data needed for consultation, and handles it with care.`,
      sections: ko
        ? [
            { h: "수집하는 항목", p: "필수: 이름, 국적, 연락 수단 1개 이상(전화번호, 카카오톡 ID, 텔레그램 ID, 이메일 중 선택), 문의 서비스, 문의 내용\n선택: 도착일, 출발일, 인원\n접속 과정에서 IP 주소가 부정 이용 방지를 위해 일시적으로 처리됩니다." },
            { h: "이용 목적", p: "문의 확인과 회신, 일정 상담, 서비스 제공을 위한 예약 협의에만 이용합니다. 광고성 정보를 보내기 위해 이용하지 않습니다." },
            { h: "보관 기간", p: `문의 접수일로부터 ${months}개월간 보관한 뒤 삭제합니다. 관계 법령이 더 긴 보관을 요구하는 경우 그 기간을 따릅니다.` },
            { h: "제3자 제공", p: "고객이 예약을 요청하신 경우에 한해, 예약에 필요한 정보를 해당 호텔, 차량, 골프장, 식당 등에 고객의 동의를 받아 전달합니다. 그 외에는 법령에 따른 요청이 없는 한 제공하지 않습니다." },
            { h: "처리 위탁과 국외 이전", p: "홈페이지 운영을 위해 호스팅, 데이터베이스, 이메일 발송 서비스를 이용하며, 이 과정에서 정보가 국외 서버에 저장될 수 있습니다. 이용 중인 업체와 서버 위치는 아래 연락처로 문의하시면 안내해 드립니다." },
            { h: "이용자의 권리", p: `언제든지 본인 정보의 열람, 정정, 삭제, 처리 정지를 요청하고 동의를 철회하실 수 있습니다. ${contact}(으)로 요청해 주세요.` },
            { h: "안전성 확보 조치", p: "전송 구간을 암호화하고, 문의 내용은 인증된 관리자만 열람하도록 접근 권한을 제한합니다." },
            { h: "쿠키", p: "이 홈페이지는 광고나 방문자 추적을 위한 쿠키를 사용하지 않습니다. 관리자 로그인 유지에만 쿠키를 사용합니다." },
            { h: "개인정보 보호책임자", p: `${officer}\n문의: ${contact}` },
          ]
        : [
            { h: "What we collect", p: "Required: name, nationality, at least one contact method (phone, KakaoTalk ID, Telegram ID or email), service of interest and your message.\nOptional: arrival date, departure date, number of guests.\nYour IP address is processed briefly to prevent abuse of the form." },
            { h: "Why we use it", p: "Only to read and answer your inquiry, plan your itinerary and discuss the reservations you ask for. We do not use it to send advertising." },
            { h: "How long we keep it", p: `${months} months from the date of your inquiry, after which it is deleted, unless the law requires a longer period.` },
            { h: "Sharing", p: "When you ask us to make a reservation, we pass the details needed to the hotel, driver, golf course or restaurant with your consent. Otherwise we do not share your data unless required by law." },
            { h: "Processors and transfers abroad", p: "We use hosting, database and email delivery providers, so data may be stored on servers in other countries. Contact us for the current list of providers and locations." },
            { h: "Your rights", p: `You may ask to see, correct, delete or restrict your data, or withdraw consent, at any time through ${contact}.` },
            { h: "Security", p: "Data is encrypted in transit, and only authenticated administrators can read inquiries." },
            { h: "Cookies", p: "This website uses no advertising or tracking cookies. A cookie is used only to keep administrators signed in." },
            { h: "Privacy contact", p: `${officer}\nReach us through ${contact}` },
          ],
    },
    terms: {
      title: { ko: "이용약관", en: "Terms of use" },
      intro: ko ? `이 약관은 ${who}(이하 ‘회사’)의 홈페이지와 컨시어지 상담 이용에 적용됩니다.` : `These terms apply to the website and concierge consultations of ${who} (“we”).`,
      sections: ko
        ? [
            { h: "서비스의 내용", p: "회사는 호텔, 교통, 골프, 식사 등의 예약을 상담하고 대행하며, 카지노 방문과 환전에 관한 일반적인 정보를 안내합니다. 회사는 카지노, 환전소, 숙박시설을 운영하지 않습니다." },
            { h: "이용 자격", p: "서비스는 만 21세 이상을 대상으로 합니다. 카지노 입장 자격은 현지 법령과 각 시설의 규정에 따릅니다." },
            { h: "예약과 비용", p: "문의를 보내신 것만으로 예약이 확정되지 않습니다. 비용과 취소 조건을 안내받고 동의하신 때에 예약이 확정됩니다. 변경과 환불은 각 제공 업체의 규정을 따릅니다." },
            { h: "금지되는 이용", p: "불법 도박, 자금세탁, 미신고 외화 반출입, 성매매 등 법령에 어긋나는 목적으로 서비스를 이용할 수 없습니다. 이러한 요청은 거절하며, 필요한 경우 관계 기관에 알릴 수 있습니다." },
            { h: "게임에 대한 책임", p: "회사는 게임이나 베팅에 관여하지 않고, 결과나 수익을 보장하지 않으며, 게임 자금을 빌려주거나 중개하지 않습니다." },
            { h: "책임의 범위", p: "제3자 업체가 제공하는 서비스의 책임은 해당 업체에 있습니다. 다만 회사의 고의나 과실로 발생한 손해는 관련 법령에 따라 책임집니다." },
            { h: "약관의 변경", p: "약관을 변경하는 경우 시행 7일 전까지 공지사항으로 알립니다." },
          ]
        : [
            { h: "The service", p: "We advise on and arrange hotels, transport, golf, dining and similar reservations, and give general information about visiting casinos and exchanging currency. We do not operate casinos, money changers or accommodation." },
            { h: "Eligibility", p: "The service is for guests aged 21 and over. Casino admission follows local law and each venue's rules." },
            { h: "Reservations and costs", p: "Sending an inquiry does not confirm a reservation. A reservation is confirmed once you have received and accepted its cost and cancellation terms. Changes and refunds follow each provider's rules." },
            { h: "Prohibited use", p: "The service may not be used for unlawful purposes, including illegal gambling, money laundering, undeclared currency transport or prostitution. We refuse such requests and may report them to the authorities." },
            { h: "Gaming", p: "We take no part in gaming or betting, guarantee no outcome or return, and do not lend or broker gaming funds." },
            { h: "Liability", p: "Services supplied by third parties are the responsibility of those parties. We remain liable under applicable law for damage caused by our own intent or negligence." },
            { h: "Changes", p: "Changes to these terms are posted in Notice at least 7 days before they take effect." },
          ],
    },
    responsible: {
      title: { ko: "책임 있는 게임 이용", en: "Responsible gaming" },
      intro: ko ? "카지노 방문은 여행의 한 부분이어야 합니다. 방문 전에 아래 내용을 확인해 주세요." : "A casino visit should be one part of a trip. Please read the following before you go.",
      sections: ko
        ? [
            { h: "입장 연령", p: "필리핀의 허가 카지노는 만 21세 이상만 입장할 수 있습니다. 여권 등 신분증을 확인하며, 미성년자의 이용은 어떤 경우에도 안내하지 않습니다." },
            { h: "적용되는 법률", p: "대한민국 국민이 해외에서 도박을 하는 경우에도 국내 형법이 적용될 수 있습니다. 방문 전에 본인에게 적용되는 법률을 확인하시고, 판단이 어려우면 전문가와 상담하시기 바랍니다." },
            { h: "스스로 정하는 한도", p: "방문 전에 쓸 금액과 시간을 정하고 지켜 주세요. 생활비나 빌린 돈으로 게임을 하지 마세요. 잃은 금액을 되찾기 위해 게임을 이어 가지 마세요." },
            { h: "도움이 필요한 신호", p: "정한 한도를 자주 넘기거나, 게임 사실을 가족에게 숨기거나, 게임 때문에 일상과 업무에 지장이 생긴다면 도움을 받을 때입니다." },
            { h: "상담 기관", p: "한국도박문제예방치유원 상담전화: 국번 없이 1336 (24시간, 무료)" },
            { h: "우리의 원칙", p: "게임을 권유하지 않고, 결과나 수익을 약속하지 않으며, 게임 자금을 빌려주지 않습니다. 이용 중단을 원하시면 관련 안내를 즉시 멈춥니다." },
          ]
        : [
            { h: "Minimum age", p: "Licensed casinos in the Philippines admit guests aged 21 and over. Identification is checked, and we never assist minors under any circumstances." },
            { h: "The law that applies to you", p: "Korean nationals may be subject to Korean criminal law even when gambling abroad. Check the law that applies to you before visiting, and seek professional advice if unsure." },
            { h: "Set your own limits", p: "Decide how much money and time you will spend, and keep to it. Never play with living expenses or borrowed money, and never chase losses." },
            { h: "Signs that help is needed", p: "Regularly passing your limits, hiding play from family, or finding that it affects your work and daily life." },
            { h: "Where to get help", p: "Korea Problem Gambling Agency helpline: 1336 within Korea (24 hours, free)." },
            { h: "Our principles", p: "We never encourage play, promise outcomes or returns, or lend gaming funds. If you ask us to stop, we stop related guidance at once." },
          ],
    },
  };
}
