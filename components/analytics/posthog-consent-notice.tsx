"use client";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { Locale } from "@/lib/i18n/config";
import { localizeHref } from "@/lib/i18n/routing";
import { isPublicAnalyticsPath } from "@/lib/cloudflare-web-analytics";
import { analyticsChoiceCopy } from "@/data/i18n/analytics-choice";
import { posthogChoiceEvent } from "@/lib/posthog/contract";
import { hasPageDecision } from "@/lib/posthog/consent";
import { setPosthogPageConsent } from "./posthog-provider";

function subscribe(listener: () => void) {
  window.addEventListener(posthogChoiceEvent, listener); document.addEventListener("visibilitychange", listener);
  return () => { window.removeEventListener(posthogChoiceEvent, listener); document.removeEventListener("visibilitychange", listener); };
}
function snapshot() {
  const blocked = navigator.doNotTrack === "1" || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;
  try { return `${hasPageDecision(sessionStorage) ? "chosen" : "new"}:${blocked ? "blocked" : "allowed"}`; } catch { return "new:blocked"; }
}
export function PostHogConsentNotice({ locale }: { locale: Locale }) {
  const state = useSyncExternalStore(subscribe, snapshot, () => "server");
  const [expanded, setExpanded] = useState(false), [failed, setFailed] = useState(false);
  const path = usePathname(), query = useSearchParams().toString(), copy = analyticsChoiceCopy[locale];
  if (state === "server" || query || !isPublicAnalyticsPath(path)) return null;
  const blocked = state.endsWith(":blocked");
  function choose(allowed: boolean) { const saved = setPosthogPageConsent(allowed); setFailed(!saved); if (saved) setExpanded(false); }
  const control = "min-h-11 rounded-full border border-[#a8dce8]/60 px-5 py-2.5 text-sm font-bold text-[#e5f2f5] hover:bg-[#a8dce8]/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a8dce8] disabled:cursor-not-allowed disabled:opacity-60";
  return <aside aria-label={copy.settings} className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-3xl sm:inset-x-6 sm:bottom-5">
    {state.startsWith("new:") || expanded ? <section data-analytics-choice-open aria-labelledby="analytics-choice-title" className="max-h-[80svh] overflow-y-auto rounded-2xl border border-[#a8dce8]/35 bg-[#071923] p-5 text-[#e5f2f5] shadow-xl sm:p-6">
      <h2 id="analytics-choice-title" className="text-lg font-bold">{copy.title}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-200">{copy.body}</p>
      {blocked && <p role="status" className="mt-2 text-sm text-[#e7c48c]">{copy.blocked}</p>}
      <div className="mt-4 flex flex-wrap gap-3"><button type="button" disabled={blocked} onClick={() => choose(true)} className={control}>{copy.accept}</button><button type="button" onClick={() => choose(false)} className={control}>{copy.decline}</button></div>
      <Link href={localizeHref("/privacy#posthog-privacy", locale)} className="mt-2 inline-flex min-h-11 items-center text-sm text-[#a8dce8] underline underline-offset-4">{copy.details}</Link>
      {failed && <p role="alert" className="mt-2 text-sm text-[#e7c48c]">{copy.error}</p>}
    </section> : <button type="button" onClick={() => setExpanded(true)} className="min-h-11 rounded-full border border-white/25 bg-[#071923] px-4 text-sm text-[#e5f2f5] shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a8dce8]">{copy.settings}</button>}
  </aside>;
}
