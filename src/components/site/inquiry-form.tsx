"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, startTransition, useActionState, useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { Dictionary } from "@/content/dictionary";
import type { ChannelKey } from "@/lib/channels";
import { INQUIRY_EVENT, type InquiryPrefill } from "./section-link";
import type { InquiryField, InquiryState } from "@/lib/inquiry";

type Props = {
  action: (prev: InquiryState, form: FormData) => Promise<InquiryState>;
  t: Dictionary["form"];
  services: { id: string; label: string }[];
  channelNames: Record<ChannelKey, string>;
  pendingText: string;
  retentionMonths: number;
  privacyHref: string;
};

/** Reads ?service= and ?via= so that the rest of the form can stay in the static HTML. */
function QuerySync({ onChange }: { onChange: (service: string, via: string) => void }) {
  const q = useSearchParams();
  const service = q.get("service") ?? "";
  const via = q.get("via") ?? "";
  useEffect(() => onChange(service, via), [service, via, onChange]);
  return null;
}

export function InquiryForm({ action, t, services, channelNames, pendingText, retentionMonths, privacyHref }: Props) {
  const [state, submit, pending] = useActionState(action, { status: "idle" });
  const [service, setService] = useState("");
  const [via, setVia] = useState("");
  const [arrival, setArrival] = useState("");
  const [dismissed, setDismissed] = useState<InquiryState | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const sent = state.status === "sent" && dismissed !== state;

  const sync = useCallback((s: string, v: string) => {
    if (s) setService(s);
    setVia(v);
  }, []);
  useEffect(() => {
    const onPrefill = (e: Event) => {
      const { service, via } = (e as CustomEvent<InquiryPrefill>).detail;
      sync(service, via);
    };
    window.addEventListener(INQUIRY_EVENT, onPrefill);
    return () => window.removeEventListener(INQUIRY_EVENT, onPrefill);
  }, [sync]);

  useEffect(() => {
    if (state.status === "error") {
      const bad = form.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      (bad ?? form.current?.querySelector<HTMLElement>('[role="alert"]'))?.focus();
    }
    if (state.status === "sent") done.current?.focus();
  }, [state]);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    // Calling the action ourselves keeps what was typed if the server finds a mistake.
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => submit(data));
  };

  if (sent)
    return (
      <div ref={done} tabIndex={-1} className="flex min-h-[28rem] flex-col items-start justify-center outline-none">
        <p className="display-3 text-gold-light">{t.sentTitle}</p>
        <p className="mt-4 text-lg text-fog">{t.sentBody}</p>
        <button type="button" className="btn btn-line mt-9" onClick={() => setDismissed(state)}>
          {t.again}
        </button>
      </div>
    );

  const err = state.fields ?? {};
  const aria = (name: InquiryField, hint?: string) => ({
    "aria-invalid": err[name] ? true : undefined,
    "aria-describedby": [err[name] && `e-${name}`, hint].filter(Boolean).join(" ") || undefined,
  });
  const row = ({ name, label, required, children, className = "" }: { name: InquiryField; label: string; required?: boolean; children: ReactNode; className?: string }) => (
    <div className={className}>
      <label htmlFor={`f-${name}`} className="mb-2 block font-medium">
        {label}
        {required && <span className="ml-1.5 text-sm font-normal text-gold">{t.required}</span>}
      </label>
      {children}
      {err[name] && (
        <p id={`e-${name}`} className="mt-2 text-sm text-alert">
          {err[name]}
        </p>
      )}
    </div>
  );
  const contactInvalid = err.contact ? { "aria-invalid": true, "aria-describedby": "contact-hint" } : {};

  return (
    <form ref={form} action={submit} onSubmit={onSubmit} noValidate>
      <Suspense>
        <QuerySync onChange={sync} />
      </Suspense>
      {via in channelNames && (
        <p role="status" className="mb-8 border border-gold/50 p-5 text-gold-light">
          {pendingText.replace("{channel}", channelNames[via as ChannelKey])}
        </p>
      )}

      <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
        {row({ name: "name", label: t.name, required: true, children: <input id="f-name" name="name" className="field" autoComplete="name" required maxLength={80} {...aria("name")} /> })}
        {row({
          name: "nationality",
          label: t.nationality,
          required: true,
          children: (
            <select id="f-nationality" name="nationality" className="field" required defaultValue="" {...aria("nationality")}>
              <option value="" disabled>
                {t.choose}
              </option>
              {Object.entries(t.nationalities).map(([code, label]) => (
                <option key={code} value={code}>
                  {label}
                </option>
              ))}
            </select>
          ),
        })}

        <p id="contact-hint" className={`-mb-2 sm:col-span-2 ${err.contact ? "text-alert" : "text-fog"}`}>
          {err.contact ?? t.contactHint}
        </p>
        {row({ name: "phone", label: t.phone, children: <input id="f-phone" name="phone" type="tel" className="field" autoComplete="tel" maxLength={40} {...aria("phone", "contact-hint")} {...contactInvalid} /> })}
        {row({ name: "email", label: t.email, children: <input id="f-email" name="email" type="email" className="field" autoComplete="email" maxLength={160} {...aria("email", "contact-hint")} {...contactInvalid} /> })}
        <div>
          <label htmlFor="f-kakao" className="mb-2 block font-medium">
            {t.kakao}
          </label>
          <input id="f-kakao" name="kakao" className="field" autoComplete="off" autoCapitalize="none" maxLength={80} aria-describedby="contact-hint" {...contactInvalid} />
        </div>
        <div>
          <label htmlFor="f-telegram" className="mb-2 block font-medium">
            {t.telegram}
          </label>
          <input id="f-telegram" name="telegram" className="field" autoComplete="off" autoCapitalize="none" maxLength={80} aria-describedby="contact-hint" {...contactInvalid} />
        </div>

        {row({
          name: "service",
          label: t.service,
          required: true,
          className: "sm:col-span-2",
          children: (
            <select id="f-service" name="service" className="field" required value={service} onChange={(e) => setService(e.target.value)} {...aria("service")}>
              <option value="" disabled>
                {t.choose}
              </option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          ),
        })}
        <div className="grid gap-x-5 gap-y-6 sm:col-span-2 sm:grid-cols-3">
          {row({ name: "arrival", label: t.arrival, children: <input id="f-arrival" name="arrival" type="date" className="field" value={arrival} onChange={(e) => setArrival(e.target.value)} {...aria("arrival")} /> })}
          {row({ name: "departure", label: t.departure, children: <input id="f-departure" name="departure" type="date" className="field" min={arrival || undefined} {...aria("departure")} /> })}
          {row({ name: "guests", label: t.guests, children: <input id="f-guests" name="guests" type="number" inputMode="numeric" min={1} max={200} className="field" {...aria("guests")} /> })}
        </div>
        {row({
          name: "message",
          label: t.message,
          required: true,
          className: "sm:col-span-2",
          children: <textarea id="f-message" name="message" rows={5} className="field resize-y" required maxLength={4000} placeholder={t.messageHint} {...aria("message")} />,
        })}
      </div>

      <div className="absolute -left-[999rem]" aria-hidden="true">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="mt-8 space-y-4">
        <div>
          <label className="flex min-h-11 items-start gap-3 py-2">
            <input type="checkbox" name="adult" className="check mt-0.5" required {...aria("adult")} />
            <span>{t.adult}</span>
          </label>
          {err.adult && (
            <p id="e-adult" className="text-sm text-alert">
              {err.adult}
            </p>
          )}
        </div>
        <div>
          <label className="flex min-h-11 items-start gap-3 py-2">
            <input type="checkbox" name="consent" className="check mt-0.5" required {...aria("consent", "consent-detail")} />
            <span>{t.consent}</span>
          </label>
          <p id="consent-detail" className="pl-[2.125rem] text-sm text-fog">
            {t.consentDetail.replace("{n}", String(retentionMonths))}{" "}
            <Link href={privacyHref} target="_blank" className="link-line whitespace-nowrap">
              {t.policy}
            </Link>
          </p>
          {err.consent && (
            <p id="e-consent" className="mt-2 text-sm text-alert">
              {err.consent}
            </p>
          )}
        </div>
      </div>

      <button type="submit" disabled={pending} className="btn btn-gold mt-9 w-full disabled:opacity-60 sm:w-auto sm:min-w-56">
        {pending ? t.sending : t.submit}
      </button>
      {state.status === "error" && (
        <p role="alert" tabIndex={-1} className="mt-5 text-alert outline-none">
          {state.message}
        </p>
      )}
    </form>
  );
}
