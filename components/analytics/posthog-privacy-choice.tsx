"use client";
import { useState } from "react";
import { posthogPrivacy } from "@/data/i18n/posthog";
import type { Locale } from "@/lib/i18n/config";
import { setInsightsConsent } from "@/components/insights/collector";
import { setPosthogConsent } from "./posthog-provider";
import { analyticsChoiceCopy } from "@/data/i18n/analytics-choice";
export function PostHogPrivacyChoice({ locale }: { locale: Locale }) {
  const copy = posthogPrivacy[locale], tool = analyticsChoiceCopy[locale], [status, setStatus] = useState("");
  function choose(purpose: "reach" | "insights", allowed: boolean) {
    const saved = setPosthogConsent(purpose, allowed);
    setStatus(saved ? copy.saved : copy.failed);
  }
  return <section id="posthog-privacy" aria-labelledby="posthog-privacy-title" className="scroll-mt-28 border-b border-white/15 py-14">
    <h2 id="posthog-privacy-title" className="text-3xl font-black text-white">PostHog EU · Global Reach / Insights</h2>
    <p className="mt-5 leading-7 text-slate-300">{copy.body}</p>
    <a href="https://posthog.com/privacy" rel="noreferrer" className="mt-4 inline-flex min-h-11 items-center text-[#a8dce8] underline">PostHog · Privacy</a>
    {(["reach", "insights"] as const).map((purpose) => <fieldset key={purpose} className="mt-5"><legend className="font-bold text-white">{copy[purpose]}</legend>
      <div className="mt-3 flex flex-wrap gap-3">{[true, false].map((allowed) => <button key={String(allowed)} type="button" onClick={() => choose(purpose, allowed)} className="min-h-11 rounded-full border border-white/20 px-4 font-bold text-white">{allowed ? copy.allow : copy.stop}</button>)}</div>
    </fieldset>)}
    <fieldset className="mt-5"><legend className="font-bold text-white">{tool.tools}</legend><p className="mt-3 leading-7 text-slate-300">{tool.toolBody}</p>
      <div className="mt-3 flex flex-wrap gap-3">{[true, false].map((allowed) => <button key={String(allowed)} type="button" onClick={() => setStatus(setInsightsConsent(allowed) ? copy.saved : copy.failed)} className="min-h-11 rounded-full border border-white/20 px-4 font-bold text-white">{allowed ? copy.allow : copy.stop}</button>)}</div>
    </fieldset><p role="status" className="mt-3 text-slate-200">{status}</p>
  </section>;
}
