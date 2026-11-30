import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { insightsQueries, mergePosthogInsights, type PosthogAudienceRows } from "../lib/posthog/aggregates";
import { InsightsDashboard } from "../components/admin/insights-dashboard";
import { empty } from "./fixtures/insights-founder";
import type { InsightsData } from "../lib/insights/read";
import { loadSource } from "./helpers/load-source";
import * as aggregates from "../lib/posthog/aggregates";

const now = Date.parse("2026-11-30T12:00:00Z");
const audience: PosthogAudienceRows = { summary: [[14, "2026-11-29T09:00:00Z", "2026-11-29T10:00:00Z"]], pages: [["/", 7], ["/community", 7]], monthly: [["2026-11-01", 14]], countries: [["DE", 14]] };
const metrics = [["community_view", "community:overview", 7, "2026-11-29T09:00:00Z", "2026-11-29T10:00:00Z"]];
const legacy: InsightsData = { ...empty, metrics: [{ name: "article_view", contentId: "article:old", count: 999 }, { name: "tool_start", contentId: "tool:" + "a".repeat(32), count: 2 }] };
const merge = (rows = audience, contents = metrics) => mergePosthogInsights(legacy, contents, [["2026-11-29", 14]], "7d", now, rows);

test("all public pageviews include unclassified overview pages once, with separate content and lifecycle totals", () => {
  const state = merge(); assert.equal(state.status, "available"); if (state.status !== "available") return;
  assert.equal(state.pageviews?.total, 14); assert.equal(state.daily[0].count, 14);
  assert.equal(state.metrics.find((m) => m.name === "community_view")?.count, 7);
  assert.equal(state.metrics.find((m) => m.name === "tool_start")?.count, 2);
  assert.ok(!state.metrics.some((m) => m.contentId === "article:old"));
  assert.equal(state.startedAt, "2026-11-29T09:00:00.000Z");
  const html = renderToStaticMarkup(<InsightsDashboard state={state} catalog={[]} period="7d" collecting posthog />);
  for (const term of ["Öffentliche Seitenaufrufe", "Inhaltsbezogene Aufrufe", "Monatliche Entwicklung", "Meistgesehene öffentliche Seiten", "Deutschland", "Startseite"]) assert.ok(html.includes(term));
  for (const count of [14, 7, 2]) assert.match(html, new RegExp(">" + count + "</span>"));
  assert.doesNotMatch(html, />23<|>1013</);
});

test("overview-only activity establishes genuine history without invented content", () => {
  const state = merge(audience, []); assert.equal(state.status, "available"); if (state.status !== "available") return;
  assert.ok(state.startedAt); assert.equal(state.pageviews?.total, 14);
  const html = renderToStaticMarkup(<InsightsDashboard state={{ ...state, metrics: [] }} catalog={[]} period="7d" collecting posthog />);
  assert.doesNotMatch(html, /Noch keine freigegebenen Ereignisse|Keine Ereignisse im gewählten Zeitraum<\/h2>/);
  assert.match(html, />0<\/span>/);
});

test("query populations share the public scope; totals and daily development do not require content IDs", () => {
  const q = insightsQueries("7d", now);
  assert.match(q.metrics, /bts_content_id IS NOT NULL/);
  for (const name of ["summary", "daily", "pages", "monthly", "countries"] as const) {
    assert.doesNotMatch(q[name], /bts_content_id IS NOT NULL/);
    assert.match(q[name], /bts_insights = true/); assert.match(q[name], /properties\.\$pathname IN/);
  }
  assert.match(q.countries, /bts_reach = true/); assert.match(q.countries, /HAVING views >= 5/);
  assert.match(q.countries, /timestamp < '2026-11-30 00:00:00'/);
  assert.match(q.monthly, /toTimeZone\(timestamp, 'UTC'\)/);
});

test("private, query-bearing, unknown and unsafe page paths fail closed; seven locale overviews are accepted", () => {
  for (const path of ["/admin", "/account", "/api/insights/event", "/community?email=x", "//evil.test", "/tools/unknown", "/life-alignment/session/token", "/writing/%61"]) {
    assert.equal(merge({ ...audience, pages: [[path, 14]] }).status, "unavailable", path);
  }
  for (const path of ["/", "/en", "/es", "/tr", "/pl", "/el", "/ru", "/en/writing/public-story"]) assert.equal(merge({ ...audience, pages: [[path, 14]] }).status, "available", path);
});

test("incomplete, inconsistent, duplicated, unsafe and low-volume aggregates never become misleading totals", () => {
  const invalid: PosthogAudienceRows[] = [
    { ...audience, summary: [] }, { ...audience, summary: [[15, ...audience.summary[0].slice(1)]] },
    { ...audience, pages: [["/", 7], ["/", 7]] }, { ...audience, monthly: [["2026-11-01", 13]] },
    { ...audience, monthly: [["2026-10-01", 14]] }, { ...audience, countries: [["ZZ", 14]] },
    { ...audience, countries: [["DE", 4]] }, { ...audience, countries: [["DE", 15]] },
    { ...audience, pages: [["/", Number.MAX_SAFE_INTEGER + 1]] },
  ];
  for (const row of invalid) assert.equal(merge(row).status, "unavailable");
  assert.equal(mergePosthogInsights({ status: "unavailable" }, metrics, [], "7d", now, audience).status, "unavailable");
});

test("unknown or suppressed countries remain honest; empty data invents no history", () => {
  const state = merge({ ...audience, countries: [] }); assert.equal(state.status, "available"); if (state.status !== "available") return;
  const html = renderToStaticMarkup(<InsightsDashboard state={state} catalog={[]} period="7d" collecting posthog />);
  assert.match(html, /keine bestätigte Null/);
  const zero = mergePosthogInsights(empty, [], [], "7d", now, { summary: [[0, null, null]], pages: [], monthly: [], countries: [] });
  assert.equal(zero.status, "available"); if (zero.status === "available") { assert.equal(zero.startedAt, null); assert.equal(zero.pageviews?.total, 0); }
});

test("server reader requires the existing authorized RPC, reconciles all queries, and rejects partial failures", async () => {
  let requests = 0, fail = false;
  const reader = loadSource<typeof import("../lib/posthog/read")>("lib/posthog/read.ts", {
    "server-only": {}, "next/cache": { unstable_cache: (fn: unknown) => fn },
    "./config": { posthogProjectId: 372870, posthogEnabled: () => true },
    "./aggregates": aggregates, "@/lib/insights/catalog": { localizedInsightTargets: () => [] },
  }, { process: { env: { POSTHOG_QUERY_KEY: "local-test-fixture" } }, Date: { now: () => now }, fetch: async (_url: string, init: RequestInit) => {
    requests++; const query = JSON.parse(init.body as string).query.query as string;
    const results = query.startsWith("SELECT properties.bts_content_event") ? metrics
      : query.startsWith("SELECT toString(toDate(") ? [["2026-11-29", 14]]
      : query.startsWith("SELECT count()") ? audience.summary
      : query.startsWith("SELECT properties.$pathname") ? audience.pages
      : query.startsWith("SELECT country,") ? audience.countries : audience.monthly;
    return Response.json(fail ? { error: "fixture failure" } : { results });
  } });
  assert.equal((await reader.readPosthogInsights({ status: "unavailable" }, "7d")).status, "unavailable");
  assert.equal(requests, 0);
  const state = await reader.readPosthogInsights(empty, "7d");
  assert.equal(requests, 6); assert.equal(state.status, "available");
  if (state.status === "available") assert.equal(state.pageviews?.total, 14);
  fail = true;
  assert.equal((await reader.readPosthogInsights(empty, "7d")).status, "unavailable");
});
