import "server-only";
import { unstable_cache } from "next/cache";
import { posthogEnabled, posthogProjectId } from "./config";
import { insightsQueries, mergePosthogInsights, parsePosthogReach, reachQueries } from "./aggregates";
import type { InsightsState } from "@/lib/insights/read";
import type { InsightPeriod } from "@/lib/insights/contract";
import type { ReachDataset } from "@/lib/analytics/reach-periods";
import { localizedInsightTargets } from "@/lib/insights/catalog";

/** Supported embedded-analytics API; aggregate rows only. No raw events, exports or database writes. */
export async function queryPosthog(query: string, key = process.env.POSTHOG_QUERY_KEY, request: typeof fetch = fetch): Promise<unknown[][]> {
  if (!key) throw new Error("PostHog aggregate access unavailable");
  const response = await request(`https://eu.posthog.com/api/projects/${posthogProjectId}/query/`, {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: { kind: "HogQLQuery", query }, refresh: "blocking" }),
    redirect: "error", cache: "no-store", signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("PostHog aggregate access unavailable");
  const result: unknown = await response.json();
  if (!result || typeof result !== "object") throw new Error("Invalid aggregate response");
  const r = result as { results?: unknown; hasMore?: unknown; error?: unknown; query_status?: { complete?: boolean; error?: unknown } };
  if (r.hasMore || r.error || r.query_status?.error || r.query_status?.complete === false || !Array.isArray(r.results) || !r.results.every(Array.isArray)) throw new Error("Incomplete aggregate response");
  return r.results;
}
const readReach = unstable_cache(async (): Promise<ReachDataset> => {
  const now = Date.now(), q = reachQueries(now);
  const [countries, growth] = await Promise.all([queryPosthog(q.countries), queryPosthog(q.growth)]);
  return parsePosthogReach(countries, growth, now);
}, ["btshq-posthog-reach-v1"], { revalidate: 3600 });
export async function readPosthogReach(): Promise<ReachDataset> {
  const unavailable = { status: "unavailable", reason: "provider" } as const;
  if (!posthogEnabled() || !process.env.POSTHOG_QUERY_KEY) return { since: unavailable, recent: unavailable };
  try { return await readReach(); } catch { return { since: unavailable, recent: unavailable }; }
}
const readMetrics = unstable_cache(async (period: InsightPeriod) => {
  const now = Date.now(), targets = localizedInsightTargets(), q = insightsQueries(period, now, targets);
  const [metrics, daily, summary, pages, monthly, countries] = await Promise.all([
    queryPosthog(q.metrics), queryPosthog(q.daily), queryPosthog(q.summary),
    queryPosthog(q.pages), queryPosthog(q.monthly), queryPosthog(q.countries),
  ]);
  return { now, targets, metrics, daily, audience: { summary, pages, monthly, countries } };
}, ["btshq-posthog-insights-v2"], { revalidate: 300 });
/** Called only after requireAdminPage(true) AND the current admin/AAL2 database RPC succeeds. */
export async function readPosthogInsights(legacy: InsightsState, period: InsightPeriod): Promise<InsightsState> {
  if (legacy.status !== "available" || !posthogEnabled() || !process.env.POSTHOG_QUERY_KEY) return { status: "unavailable" };
  try { const r = await readMetrics(period); return mergePosthogInsights(legacy, r.metrics, r.daily, period, r.now, r.audience, r.targets); }
  catch { return { status: "unavailable" }; }
}
