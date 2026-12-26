import type { SVGProps } from "react";
import type { ChannelKey } from "@/lib/channels";

const Icon = ({ children, ...p }: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    {children}
  </svg>
);

export const MenuIcon = () => <Icon><path d="M3 8h18M3 16h18" /></Icon>;
export const CloseIcon = () => <Icon><path d="m5 5 14 14M19 5 5 19" /></Icon>;
export const PrevIcon = () => <Icon><path d="m14.5 5-7 7 7 7" /></Icon>;
export const NextIcon = () => <Icon><path d="m9.5 5 7 7-7 7" /></Icon>;
export const StarIcon = ({ on }: { on: boolean }) => (
  <Icon width="18" height="18" fill={on ? "currentColor" : "none"}><path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.700l5.900-.8z" /></Icon>
);

export function ChannelIcon({ channel }: { channel: ChannelKey }) {
  if (channel === "kakao")
    return <Icon width="22" height="22"><path d="M12 4.500c-5 0-9 3.100-9 7 0 2.500 1.700 4.700 4.200 5.900L6.300 20.500l3.800-2.200c.6.1 1.300.2 1.900.2 5 0 9-3.100 9-7s-4-7-9-7Z" /></Icon>;
  if (channel === "telegram") return <Icon width="22" height="22"><path d="M21 4 3 11.200l5.600 2 2.100 6.300 3.100-4 4.700 3.500L21 4Zm-12.400 9.200L21 4 10.700 15" /></Icon>;
  return <Icon width="22" height="22"><path d="M5.500 3.500h3l1.700 4.500-2.200 1.600a12 12 0 0 0 6.400 6.400l1.600-2.200 4.500 1.700v3a2 2 0 0 1-2.200 2A17 17 0 0 1 3.500 5.700a2 2 0 0 1 2-2.200Z" /></Icon>;
}

/** Icons for the four "Why choose us" points, in order. */
export const benefitIcons = [
  // ledger with a checked line
  <Icon key="0" width="40" height="40" strokeWidth="1"><path d="M5 3.500h14v17H5zM8.500 3.500v17M11.500 8h4.500M11.500 11.500h4.500M11.500 15.800l1.500 1.400 3-3" /></Icon>,
  // place card with a crest
  <Icon key="1" width="40" height="40" strokeWidth="1"><path d="M3 18.500 6 7.500h12l3 11zM12 10l.9 1.900 2.100.2-1.600 1.400.5 2.100-1.900-1.100-1.900 1.100.5-2.100L9 12.100l2.100-.2z" /></Icon>,
  // stopwatch
  <Icon key="2" width="40" height="40" strokeWidth="1"><path d="M12 6.500a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM12 6.500V3.500M9.500 3.500h5M12 13.500V10M12 13.500l2.500 1.500M17.500 7.500 19 6" /></Icon>,
  // concierge bell
  <Icon key="3" width="40" height="40" strokeWidth="1"><path d="M3.500 18.500h17M5 16a7 7 0 0 1 14 0zM12 9V7M10 7h4" /></Icon>,
];

/** The bell dome from the wordmark. */
export const Mark = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 32 24" fill="none" stroke="currentColor" strokeWidth="1.500" aria-hidden="true" {...p}>
    <path d="M4 18a12 12 0 0 1 24 0zM1 22h30M16 6V2.500M12.500 2.500h7" />
  </svg>
);
