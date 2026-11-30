import assert from "node:assert/strict";
import test from "node:test";
import * as runtime from "react/jsx-runtime";
import { randomUUID } from "node:crypto";
import { loadSource } from "./helpers/load-source";
import * as contract from "../lib/posthog/contract";
import * as aggregates from "../lib/posthog/aggregates";
import * as source from "../lib/analytics/pageview-source";
import * as consentStore from "../lib/posthog/consent";
import { posthogPrivacy } from "../data/i18n/posthog";
import type { InsightsState } from "../lib/insights/read";
import { renderToStaticMarkup } from "react-dom/server";
import { PostHogPrivacyChoice } from "../components/analytics/posthog-privacy-choice";
import type { Locale } from "../lib/i18n/config";

const now = Date.parse("2026-12-30T12:00:00.000Z"), target = { href: "/writing" };
const consent = { reach: true, insights: true };
const browser = { origin: "https://btshq.online", path: "/writing", search: "", visible: true, dnt: "0", gpc: false, automated: false };
test("source switch fails closed for off, unknown values and missing credentials while preserving default", () => {
  assert.equal(source.legacyPageviewsEnabled({}), true);
  assert.equal(source.legacyPageviewsEnabled({ BTS_PAGEVIEW_SOURCE: "first-party" }), true);
  for (const value of ["posthog", "off", "invalid"]) assert.equal(source.legacyPageviewsEnabled({ BTS_PAGEVIEW_SOURCE: value }), false);
});
test("SDK configuration is Production-only and only the ingestion token is returned", () => {
  const config = loadSource<typeof import("../lib/posthog/config")>("lib/posthog/config.ts", { "server-only": {},
    "@/lib/analytics/first-party-config": { firstPartyReachRuntime: (e: Record<string, string>) => e.VERCEL_ENV === "production" }, "@/lib/analytics/pageview-source": source });
  const env = { NODE_ENV: "production" as const, BTS_PAGEVIEW_SOURCE: "posthog", VERCEL_ENV: "production", BTS_REACH_ENABLED: "true", BTS_INSIGHTS_MODE: "collect", POSTHOG_PROJECT_TOKEN: "phc_localfixture", POSTHOG_QUERY_KEY: "local-secret-fixture" };
  assert.deepEqual(config.posthogBrowserConfig(env), { host: "https://eu.i.posthog.com", token: "phc_localfixture", reach: true, insights: true });
  assert.equal(config.posthogBrowserConfig({ ...env, BTS_REACH_ENABLED: "false", BTS_INSIGHTS_MODE: "maintain" }), null);
  assert.equal(config.posthogBrowserConfig({ ...env, BTS_INSIGHTS_MODE: "maintain" })?.insights, false);
  assert.equal(config.posthogBrowserConfig({ ...env, BTS_REACH_ENABLED: "false" })?.reach, false);
  for (const change of [{ VERCEL_ENV: "preview" }, { POSTHOG_PROJECT_TOKEN: "" }, { BTS_PAGEVIEW_SOURCE: "off" }]) assert.equal(config.posthogBrowserConfig({ ...env, ...change }), null);
});
for (const [name, changes] of Object.entries({ noConsent: {}, dnt: { dnt: "1" }, gpc: { gpc: true }, query: { search: "?email=private" }, hidden: { visible: false }, preview: { origin: "https://example.vercel.app" }, localhost: { origin: "http://localhost:3000" }, automated: { automated: true }, staleRoute: { path: "/account" } })) {
  test("no capture for " + name, () => assert.equal(contract.canCapture({ ...browser, ...changes }, name === "noConsent" ? { reach: false, insights: false } : consent, target), false));
}
test("seven locales allow only known public content and exclude private/unknown destinations", () => {
  for (const prefix of ["", "/en", "/es", "/tr", "/pl", "/el", "/ru"]) {
    assert.ok(contract.pageTarget(prefix + "/writing", []));
    for (const path of ["/admin", "/account", "/api/reach/view", "/writing/draft", "/tools/unknown", "/community?token=x", "/people/%61dmin"]) assert.equal(contract.pageTarget(prefix + path, []), null);
    assert.ok(contract.pageTarget(prefix + "/tools/public-tool", [{ href: prefix + "/tools/public-tool", id: "tool:" + "a".repeat(32), event: "tool_view" }]));
    for (const denied of ["/account", "/admin", "/api/private", "/life-alignment/session/example", "/life-alignment/partner/shared-device"]) assert.equal(contract.pageTarget(prefix + denied, [{ href: prefix + denied }]), null);
  }
});
test("purpose separation prevents country or content enrichment without the corresponding consent", () => {
  const content = { href: "/tools/public-tool", id: "tool:" + "a".repeat(32), event: "tool_view" as const };
  assert.equal(contract.pageProperties(content, { reach: false, insights: true }, "DE").$geoip_country_code, undefined);
  assert.equal(contract.pageProperties(content, { reach: true, insights: false }, "DE").bts_content_id, undefined);
  assert.equal(contract.pageProperties(content, consent, "ZZ").$geoip_country_code, undefined);
});
test("before_send rebuilds the entire event and drops all identifiers, URLs, answers and person updates", () => {
  const properties = { ...contract.pageProperties(target, consent, "DE"), bts_event_id: randomUUID(), distinct_id: "private-user-id", $session_id: "private", $device_id: "private", $referrer: "https://private.invalid/?secret=1", $set: { email: "private" }, answer: "private", score: 123, $geoip_city_name: "private", $ip: "private" };
  const event = { event: "$pageview", properties, uuid: randomUUID(), timestamp: new Date(now), person: { email: "private" } };
  const filtered = contract.minimizeEvent(event, () => true)!;
  for (const value of ["private", "email", "score", "answer", "$session_id", "$device_id", "$referrer", "$set", "$ip", "city"]) assert.ok(!JSON.stringify(filtered).includes(value));
  assert.equal(filtered.properties.$geoip_country_code, "DE");
  assert.equal(filtered.properties.distinct_id, properties.bts_event_id); assert.equal(filtered.uuid, properties.bts_event_id);
  assert.equal(filtered.properties.$geoip_disable, true);
  assert.equal(filtered.properties.$process_person_profile, false);
  assert.equal(contract.minimizeEvent(event, () => false), null);
  assert.equal(contract.minimizeEvent({ ...event, event: "$identify" }, () => true), null);
  assert.equal(contract.minimizeEvent({ ...event, properties: { ...properties, $pathname: "/writing?secret=x" } }, () => true), null);
  const options = contract.sdkConfig("https://eu.i.posthog.com", () => true);
  assert.equal(options.persistence, "memory"); assert.equal(options.disable_persistence, true);
  for (const key of ["autocapture", "capture_pageview", "capture_pageleave", "rageclick", "enable_heatmaps", "capture_performance", "capture_exceptions", "save_referrer", "save_campaign_params"] as const) assert.equal(options[key], false);
  assert.equal(options.person_profiles, "never"); assert.equal(options.disable_session_recording, true); assert.equal(options.advanced_disable_flags, true);
});
test("real provider component defers SDK, deduplicates StrictMode-style reruns, handles SPA and revocation during import", async () => {
  const refs: { current: unknown }[] = []; let index = 0; let path = "/writing"; let choice = false; let captures = 0; let inits = 0;
  const effects: (() => unknown)[] = [], sent: object[] = [];
  const window = new EventTarget();
  const document = { visibilityState: "visible" };
  class SDK { init() { inits++; } capture(_name: string, props: object) { captures++; sent.push(props); } }
  const component = loadSource<typeof import("../components/analytics/posthog-provider")>("components/analytics/posthog-provider.tsx", {
    react: { createContext: () => ({ Provider: "provider" }), useContext: () => null, useEffect: (f: () => unknown) => effects.push(f), useCallback: (f: unknown) => f,
      useRef: (initial: unknown) => refs[index++] ?? (refs[index - 1] = { current: initial }), Suspense: "suspense" },
    "react/jsx-runtime": runtime, "next/navigation": { usePathname: () => path, useSearchParams: () => new URLSearchParams() },
    "@/lib/posthog/contract": contract, "@/lib/posthog/consent": consentStore, "posthog-js": { PostHog: SDK },
  }, { window, document, location: { origin: "https://btshq.online", get pathname() { return path; }, search: "" },
    navigator: { doNotTrack: "0", webdriver: false, userAgent: "Local fixture" }, crypto: { randomUUID }, sessionStorage: { getItem: () => choice ? "yes" : null } });
  const render = () => { index = 0; effects.length = 0;
    const element = component.PostHogProvider({ config: { host: "https://eu.i.posthog.com", token: "phc_localfixture", reach: true, insights: true }, country: "DE", targets: [], children: null });
    effects.forEach((f) => f()); return element.props.value as (t: contract.PageTarget) => Promise<void>; };
  let capture = render(); await capture(target); assert.equal(inits, 0);
  choice = true; const cancelled = capture(target); choice = false; await cancelled; assert.equal(inits, 0);
  choice = true; await capture(target); await capture(target); assert.equal(inits, 1); assert.equal(captures, 1);
  path = "/community"; capture = render(); await capture({ href: path }); assert.equal(captures, 2);
  path = "/account"; render(); path = "/writing"; capture = render(); await capture(target); assert.equal(captures, 3);
  assert.equal(new Set(sent.map((p) => (p as { distinct_id: string }).distinct_id)).size, 3);
  choice = false; path = "/community"; capture = render(); await capture({ href: path }); assert.equal(captures, 3);
});
test("public projection distinguishes low-volume suppression from missing API access and validates rows", () => {
  assert.equal(aggregates.parsePosthogReach([], [], now).since.status, "unavailable");
  const good = aggregates.parsePosthogReach([["DE", 15, 5], ["ES", 6, 6]], [["2026-12-29", 11]], now);
  assert.equal(good.since.status, "available"); assert.equal(good.recent.status, "available");
  for (const rows of [[["ZZ", 5, 5]], [["DE", 5, 6]], [["DE", 6, 5]], [["DE", -1, 0]], [["DE", 5, 5], ["DE", 5, 5]]]) assert.deepEqual(aggregates.parsePosthogReach(rows, [], now).since, { status: "unavailable", reason: "provider" });
  const q = aggregates.reachQueries(now); assert.ok(q.countries.includes("HAVING views >= 5")); assert.ok(q.countries.includes("bts_reach = true")); assert.ok(q.countries.includes("timestamp < '2026-12-30 00:00:00'"));
});
const legacy: InsightsState = { status: "available", asOf: new Date(now).toISOString(), periodStart: "2026-12-24T00:00:00.000Z", periodEnd: "2026-12-31T00:00:00.000Z", startedAt: null, lastEventAt: null, maintainedAt: null,
  metrics: [{ name: "tool_start", contentId: "tool:" + "a".repeat(32), count: 2 }, { name: "article_view", contentId: "article:legacy", count: 99 }], daily: [] };
test("provider content replaces old pageviews, preserves lifecycle and never creates history", () => {
  const rows = [["article_view", "article:11111111-1111-4111-8111-111111111111", 3, "2026-12-30T09:00:00Z", "2026-12-30T10:00:00Z"]];
  const audience = { summary: [[3, "2026-12-30T09:00:00Z", "2026-12-30T10:00:00Z"]], pages: [["/writing", 3]], monthly: [["2026-12-01", 3]], countries: [] };
  const result = aggregates.mergePosthogInsights(legacy, rows, [["2026-12-30", 3]], "7d", now, audience);
  assert.equal(result.status, "available"); if (result.status !== "available") return;
  assert.equal(result.metrics.reduce((s, m) => s + m.count, 0), 5); assert.equal(result.metrics.find((m) => m.name === "tool_start")?.count, 2);
  assert.equal(result.daily[0].count, 3);
  assert.equal(result.startedAt, "2026-12-30T09:00:00.000Z");
  assert.equal(aggregates.mergePosthogInsights({ status: "unavailable" }, rows, [], "all", now, audience).status, "unavailable");
  assert.equal(aggregates.mergePosthogInsights(legacy, [...rows, ...rows], [], "7d", now, audience).status, "unavailable");
});
test("aggregate reader is server-authenticated, rejects incomplete/failed API results, never redirects credentials", async () => {
  const reader = loadSource<typeof import("../lib/posthog/read")>("lib/posthog/read.ts", {
    "server-only": {}, "next/cache": { unstable_cache: (f: unknown) => f }, "./config": { posthogProjectId: 372870, posthogEnabled: () => true },
    "./aggregates": aggregates, "@/lib/insights/catalog": { localizedInsightTargets: () => [] },
  });
  let requests = 0;
  await assert.rejects(reader.queryPosthog("SELECT 1", undefined, async () => { requests++; return new Response(); })); assert.equal(requests, 0);
  const rows = await reader.queryPosthog("SELECT 1", "local-fixture", async (url, init) => { requests++; assert.equal(url, "https://eu.posthog.com/api/projects/372870/query/"); assert.equal(init?.redirect, "error"); assert.equal(init?.cache, "no-store"); return Response.json({ results: [[1]] }); });
  assert.deepEqual(rows, [[1]]);
  for (const body of [{ results: [[1]], hasMore: true }, { results: [[1]], query_status: { complete: false } }, { error: "fixture" }, { results: ["bad"] }]) await assert.rejects(reader.queryPosthog("SELECT 1", "local-fixture", async () => Response.json(body)));
  for (const status of [401, 403, 429, 500]) await assert.rejects(reader.queryPosthog("SELECT 1", "local-fixture", async () => new Response(null, { status })));
});
test("all seven disclosure locales describe new consent, provider and data minimization", () => {
  assert.equal(Object.keys(posthogPrivacy).length, 7);
  for (const copy of Object.values(posthogPrivacy)) for (const term of ["PostHog", "Vercel", "GPC", "Do Not Track", "49", "UTC", "MFA"]) assert.ok(copy.body.includes(term));
});
for (const locale of Object.keys(posthogPrivacy) as Locale[]) test(locale + ": separate named consent controls remain native keyboard-accessible buttons", () => {
  const html = renderToStaticMarkup(runtime.jsx(PostHogPrivacyChoice, { locale }));
  assert.equal((html.match(/<fieldset/g) ?? []).length, 3);
  assert.equal((html.match(/<legend/g) ?? []).length, 3);
  assert.equal((html.match(/<button type="button"/g) ?? []).length, 6);
  assert.ok(html.includes('role="status"')); assert.ok(html.includes('aria-labelledby="posthog-privacy-title"'));
});
test("server replacement gate rejects stale pageview clients but retains the real consented lifecycle endpoint", async () => {
  let calls = 0;
  const id = "tool:" + "a".repeat(32);
  const api = loadSource<typeof import("../app/api/insights/event/route")>("app/api/insights/event/route.ts", {
    "@/lib/insights/config": { insightsCollectionEnabled: () => true }, "@/lib/analytics/pageview-source": { legacyPageviewsEnabled: () => false },
    "@/lib/insights/catalog": { staticInsightsCatalog: () => [{ id, event: "tool_view", lifecycle: true }] },
    "@/lib/insights/contract": { isInsightEvent: (n: string) => ["tool_view", "tool_start", "tool_complete"].includes(n) },
    "@/lib/writing/queries": {}, "@/lib/insights/diagnostics": { insightsDiagnostic() {} },
    "@/lib/supabase/server": { getSupabaseServerClient: () => ({ rpc: async () => { calls++; return { error: null }; } }) },
  });
  const request = (name: string) => new Request("https://btshq.online/api/insights/event", { method: "POST", headers: { origin: "https://btshq.online", "sec-fetch-site": "same-origin", "x-btshq-insights-consent": "v1", "content-type": "text/plain;charset=UTF-8" }, body: JSON.stringify({ name, contentId: id, eventId: randomUUID(), at: new Date().toISOString() }) });
  assert.equal((await api.POST(request("tool_view"))).status, 404); assert.equal(calls, 0);
  assert.equal((await api.POST(request("tool_start"))).status, 204); assert.equal(calls, 1);
  assert.equal((await api.POST(request("tool_complete"))).status, 204); assert.equal(calls, 2);
});
