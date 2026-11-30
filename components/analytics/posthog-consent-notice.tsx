"use client";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { Locale } from "@/lib/i18n/config";
import { welcomeGate } from "@/lib/home-welcome";
import { localizeHref, stripLocalePrefix } from "@/lib/i18n/routing";
import { isPublicAnalyticsPath } from "@/lib/cloudflare-web-analytics";
import { analyticsChoiceCopy } from "@/data/i18n/analytics-choice";
import { posthogChoiceEvent } from "@/lib/posthog/contract";
import { hasPageDecision } from "@/lib/posthog/consent";
import { setPosthogPageConsent } from "./posthog-provider";

function subscribe(listener: () => void) {
  window.addEventListener(posthogChoiceEvent, listener); document.addEventListener("visibilitychange", listener);
  window.addEventListener("btshq:welcome-change", listener); window.addEventListener("hashchange", listener);
  const observer = new MutationObserver(listener);
  observer.observe(document.body, { subtree:true, childList:true, attributes:true, attributeFilter:["open"] });
  return () => { observer.disconnect(); window.removeEventListener("btshq:welcome-change", listener); window.removeEventListener("hashchange", listener); window.removeEventListener(posthogChoiceEvent, listener); document.removeEventListener("visibilitychange", listener); };
}
function snapshot() {
  // Reserve homepage entry for the daily welcome before either component hydrates.
  if (document.querySelector("[data-daily-welcome][open]") || stripLocalePrefix(window.location.pathname) === "/" && welcomeGate.visible(() => window.localStorage, window.location.hash)) return "deferred";
  const blocked = navigator.doNotTrack === "1" || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;
  try { return `${hasPageDecision(sessionStorage) ? "chosen" : "new"}:${blocked ? "blocked" : "allowed"}`; } catch { return "new:blocked"; }
}
export function PostHogConsentNotice({ locale }: { locale: Locale }) {
  const state = useSyncExternalStore(subscribe, snapshot, () => "server");
  const [expanded, setExpanded] = useState(false), [failed, setFailed] = useState(false);
  const path = usePathname(), query = useSearchParams().toString(), copy = analyticsChoiceCopy[locale];
  if (state === "server" || state === "deferred" || query || !isPublicAnalyticsPath(path)) return null;
  const blocked = state.endsWith(":blocked");
  function choose(allowed: boolean) { const saved = setPosthogPageConsent(allowed); setFailed(!saved); if (saved) setExpanded(false); }
  const control = "min-h-11 min-w-14 rounded-full border border-[#b7f4df]/60 px-4 py-2 text-sm font-bold text-[#e5f2f5] hover:bg-[#b7f4df]/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b7f4df] disabled:cursor-not-allowed disabled:opacity-60";
  return <aside aria-label={copy.settings} className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-4xl sm:inset-x-6 sm:bottom-5">
    {state.startsWith("new:") || expanded ? <section data-analytics-choice-open aria-labelledby="analytics-choice-title" className="grid max-h-[80svh] gap-x-5 gap-y-2 overflow-y-auto rounded-2xl border border-[#a8dce8]/35 bg-[#071923] p-3 text-[#e5f2f5] shadow-xl sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-4">
      <div className="min-w-0"><h2 id="analytics-choice-title" className="text-sm font-bold leading-5">{copy.title}</h2>
      <p className="text-xs leading-5 text-slate-200">{copy.body}</p></div>
      <div className="flex flex-wrap items-center gap-2"><div className="grid grid-cols-2 gap-2"><button type="button" onClick={() => choose(false)} className={control}>{copy.decline}</button><button type="button" disabled={blocked} onClick={() => choose(true)} className={control}>{copy.accept}</button></div>
      <Link href={localizeHref("/privacy#posthog-privacy", locale)} className="inline-flex min-h-11 items-center px-1 text-xs text-[#a8dce8] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b7f4df]">{copy.details}</Link></div>
      {blocked && <p role="status" className="text-xs text-[#e7c48c] sm:col-span-2">{copy.blocked}</p>}
      {failed && <p role="alert" className="text-xs text-[#e7c48c] sm:col-span-2">{copy.error}</p>}
    </section> : <button type="button" onClick={() => setExpanded(true)} className="min-h-11 rounded-full border border-white/25 bg-[#071923] px-4 text-sm text-[#e5f2f5] shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a8dce8]">{copy.settings}</button>}
  </aside>;
}
