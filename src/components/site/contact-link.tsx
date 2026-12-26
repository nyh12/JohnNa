"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

export const INQUIRY_EVENT = "inquiry:prefill";
export type InquiryPrefill = { service: string; via: string };

/**
 * Link to the inquiry form with ?service= or ?via=. When the form is already on
 * the page the router changes the address without scrolling, and does nothing at
 * all on a second click, so both are handled here.
 */
export function ContactLink({ href, ...props }: ComponentProps<typeof Link> & { href: string }) {
  const onClick = () => {
    const form = document.getElementById("contact");
    if (!form) return;
    const q = new URL(href, window.location.href).searchParams;
    window.dispatchEvent(new CustomEvent<InquiryPrefill>(INQUIRY_EVENT, { detail: { service: q.get("service") ?? "", via: q.get("via") ?? "" } }));
    requestAnimationFrame(() => form.scrollIntoView());
  };
  return <Link href={href} onClick={onClick} {...props} />;
}
