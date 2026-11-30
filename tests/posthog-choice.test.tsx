import assert from "node:assert/strict";
import test from "node:test";
import * as React from "react";
import * as runtime from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import { loadSource } from "./helpers/load-source";
import * as consent from "../lib/posthog/consent";
import * as contract from "../lib/posthog/contract";
import * as routing from "../lib/i18n/routing";
import * as routes from "../lib/cloudflare-web-analytics";
import { analyticsChoiceCopy } from "../data/i18n/analytics-choice";
import { insightsOptInKey } from "../lib/insights/contract";
import type { Locale } from "../lib/i18n/config";

function storage() { const values = new Map<string, string>(); return { values, getItem: (k: string) => values.get(k) ?? null, setItem: (k: string, v: string) => { values.set(k, v); }, removeItem: (k: string) => { values.delete(k); } }; }
test("Accept updates both public purposes before one event, never Tool lifecycle; Decline/withdraw remembers refusal", () => {
  const store = storage(), window = new EventTarget(), observations: contract.PostHogConsent[] = [];
  store.setItem(insightsOptInKey, "existing-tool-choice");
  window.addEventListener(contract.posthogChoiceEvent, () => observations.push(consent.readPageConsent(store)));
  const provider = loadSource<typeof import("../components/analytics/posthog-provider")>("components/analytics/posthog-provider.tsx", {
    react: React, "react/jsx-runtime": runtime, "next/navigation": {}, "@/lib/posthog/contract": contract,
    "@/lib/posthog/consent": consent,
  }, { sessionStorage: store, window });
  assert.equal(consent.hasPageDecision(store), false);
  assert.equal(provider.setPosthogPageConsent(true), true);
  assert.deepEqual(observations, [{ reach: true, insights: true }]);
  assert.equal(store.getItem(insightsOptInKey), "existing-tool-choice");
  assert.equal(provider.setPosthogPageConsent(false), true);
  assert.deepEqual(observations.at(-1), { reach: false, insights: false });
  assert.equal(consent.hasPageDecision(store), true);
  assert.equal(store.getItem(insightsOptInKey), "existing-tool-choice");
  assert.equal(provider.setPosthogConsent("reach", true), true);
  assert.deepEqual(consent.readPageConsent(store), { reach: true, insights: false });
});
test("partial storage failure revokes both public permissions without touching the Tool choice", () => {
  const store = storage(); store.setItem(insightsOptInKey, "yes");
  const broken = { ...store, setItem: (k: string, v: string) => { if (k === contract.posthogConsentKeys.insights) throw new Error("fixture"); store.setItem(k, v); } };
  assert.equal(consent.savePageConsent(broken, true), false);
  assert.deepEqual(consent.readPageConsent(store), { reach: false, insights: false });
  assert.equal(store.getItem(insightsOptInKey), "yes");
});

function notice(path = "/writing", query = "", blocked = false) {
  const store = storage(); const states: unknown[] = []; let index = 0;
  const api = loadSource<typeof import("../components/analytics/posthog-consent-notice")>("components/analytics/posthog-consent-notice.tsx", {
    react: { useSyncExternalStore: () => `${consent.hasPageDecision(store) ? "chosen" : "new"}:${blocked ? "blocked" : "allowed"}`,
      useState: (value: unknown) => { const slot = index++; if (states[slot] === undefined) states[slot] = value; return [states[slot], (v: unknown) => { states[slot] = v; }]; } },
    "react/jsx-runtime": runtime, "next/link": ({ children, ...props }: React.ComponentProps<"a">) => runtime.jsx("a", { ...props, children }),
    "next/navigation": { usePathname: () => path, useSearchParams: () => new URLSearchParams(query) },
    "@/lib/home-welcome": {}, "@/lib/i18n/routing": routing, "@/lib/cloudflare-web-analytics": routes, "@/data/i18n/analytics-choice": { analyticsChoiceCopy },
    "@/lib/posthog/contract": contract, "@/lib/posthog/consent": consent,
    "./posthog-provider": { setPosthogPageConsent: (v: boolean) => consent.savePageConsent(store, v) },
  });
  return { store, render: (locale: Locale = "de") => { index = 0; return api.PostHogConsentNotice({ locale }); } };
}
type Node = { type?: unknown; props?: { children?: unknown; onClick?: () => void; disabled?: boolean; className?: string } };
function buttons(value: unknown): Node[] { if (Array.isArray(value)) return value.flatMap(buttons); if (!value || typeof value !== "object") return []; const n = value as Node; return [...(n.type === "button" ? [n] : []), ...buttons(n.props?.children)]; }
test("German banner uses the exact approved concise question and choices", () => {
  const copy = analyticsChoiceCopy.de;
  assert.equal(copy.title, "Hilf mir, meine Seite besser zu machen.");
  assert.equal(copy.body, "Darf ich dafür anonyme Nutzungsstatistiken erfassen?");
  assert.deepEqual([copy.decline,copy.accept,copy.details], ["Nein","Ja","Datenschutz"]);
});
for (const locale of Object.keys(analyticsChoiceCopy) as Locale[]) test(locale + ": first visit has equally styled native Accept/Decline and localized details", () => {
  const n = notice(), element = n.render(locale), choices = buttons(element);
  assert.equal(choices.length, 2); assert.equal(choices[0].props?.className, choices[1].props?.className);
  assert.equal(choices[0].props?.children, analyticsChoiceCopy[locale].decline);
  assert.equal(choices[1].props?.children, analyticsChoiceCopy[locale].accept);
  assert.match(choices[0].props?.className ?? "", /min-h-11 min-w-14/);
  const html = renderToStaticMarkup(element);
  assert.ok(html.includes(analyticsChoiceCopy[locale].title)); assert.ok(html.includes(analyticsChoiceCopy[locale].decline));
  assert.ok(html.includes(routing.localizeHref("/privacy#posthog-privacy", locale)));
  assert.equal((html.match(/<p[ >]/g) ?? []).length, 1);
  assert.ok(!html.includes('aria-modal') && !html.includes('<dialog'));
  assert.equal(consent.hasPageDecision(n.store), false);
});
test("Decline hides the first-visit panel; settings reopens it; Accept and withdrawal update actual storage", () => {
  const n = notice(); buttons(n.render())[0].props!.onClick!();
  assert.equal(consent.hasPageDecision(n.store), true); assert.deepEqual(consent.readPageConsent(n.store), { reach: false, insights: false });
  const preferences = buttons(n.render()); assert.equal(preferences.length, 1); preferences[0].props!.onClick!();
  assert.equal(buttons(n.render()).length, 2); buttons(n.render())[1].props!.onClick!();
  assert.deepEqual(consent.readPageConsent(n.store), { reach: true, insights: true });
  buttons(n.render())[0].props!.onClick!(); buttons(n.render())[0].props!.onClick!();
  assert.deepEqual(consent.readPageConsent(n.store), { reach: false, insights: false }); assert.equal(n.store.getItem(insightsOptInKey), null);
});
test("DNT/GPC disables Accept; private/query routes have no analytics-choice overlay", () => {
  const blocked = buttons(notice("/writing", "", true).render());
  assert.equal(blocked[1].props?.disabled, true);
  assert.notEqual(blocked[0].props?.disabled, true);
  for (const path of ["/admin/insights", "/account", "/api/private", "/en/life-alignment/session/private"]) assert.equal(notice(path).render(), null);
  assert.equal(notice("/writing", "token=private").render(), null);
});
