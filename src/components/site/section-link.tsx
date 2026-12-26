"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";

export const INQUIRY_EVENT = "inquiry:prefill";
export type InquiryPrefill = { service: string; via: string };

/**
 * Link to a section of the home page, such as /#gallery or /?service=hotel#contact.
 *
 * On the home page itself the router does not scroll when the query changes
 * along with the hash, and ignores a repeated click, so the move is made here.
 * From any other page it is an ordinary link.
 */
export function SectionLink({ href, onClick, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    const url = new URL(href, window.location.href);
    const section = document.getElementById(url.hash.slice(1));
    if (!section || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    window.history.pushState(null, "", href);
    const detail: InquiryPrefill = { service: url.searchParams.get("service") ?? "", via: url.searchParams.get("via") ?? "" };
    window.dispatchEvent(new CustomEvent(INQUIRY_EVENT, { detail }));
    section.scrollIntoView();
  };
  return <Link href={href} onClick={go} {...props} />;
}
