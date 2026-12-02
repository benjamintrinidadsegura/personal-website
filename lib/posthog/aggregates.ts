import { isReachCountry, minimumPublicCountryViews, reachProjectId } from "@/lib/analytics/country-reach";
import { prepareReachPeriod, type ReachDataset } from "@/lib/analytics/reach-periods";
import { insightEvents, type InsightEvent, type InsightPeriod } from "@/lib/insights/contract";
import type { InsightsData, InsightsState } from "@/lib/insights/read";
import { createPublicPageViewAllowlist } from "@/lib/analytics/public-page-view";
import { pageTarget, type PageTarget } from "./contract";
import { stripLocalePrefix } from "@/lib/i18n/routing";

/** This project was created on this UTC date. Earlier traffic is not backfilled. */
export const posthogDataStart = "2026-11-28T00:00:00.000Z";
const dayMs = 86400000;
// Never imply permanent historical coverage from a provider with bounded event retention.
const availableStart = (now: number) => Math.max(Date.parse(posthogDataStart), Math.floor(now / dayMs) * dayMs - 365 * dayMs);
const scope = "event = '$pageview' AND properties.bts_source = 'posthog-eu-v1' AND properties.bts_environment = 'production' AND properties.$host = 'btshq.online'";
const date = (ms: number) => new Date(ms).toISOString();
const sqlTime = (ms: number) => date(ms).replace("T", " ").slice(0, 19);
export function reachQueries(now: number) {
  const end = Math.floor(now / dayMs) * dayMs;
  const start = availableStart(now), recent = Math.max(start, end - 30 * dayMs);
  const cells = `SELECT toDate(toTimeZone(timestamp, 'UTC')) AS day, properties.$geoip_country_code AS country, count() AS views
    FROM events WHERE timestamp >= '${sqlTime(start)}' AND timestamp < '${sqlTime(end)}'
    AND ${scope} AND properties.bts_reach = true AND properties.$geoip_country_code IS NOT NULL GROUP BY day, country HAVING views >= ${minimumPublicCountryViews}`;
  return { start, recent, end, countries: `SELECT country AS country, sum(views) AS since_views, sumIf(views, day >= toDate('${date(recent).slice(0, 10)}')) AS recent_views FROM (${cells}) GROUP BY country LIMIT 250`,
    growth: `SELECT toString(day) AS day_text, sum(views) AS views FROM (${cells}) WHERE day >= toDate('${date(Math.max(start, end - 90 * dayMs)).slice(0, 10)}') GROUP BY day ORDER BY day LIMIT 91` };
}
function publicPaths(targets: readonly PageTarget[]) {
  return [...new Set([...createPublicPageViewAllowlist(), ...targets.map((t) => t.href)])]
    .filter((path) => /^\/[a-z0-9/-]*$/u.test(path) && pageTarget(path, targets));
}
function publicInsightPath(value: unknown, targets: readonly PageTarget[]): value is string {
  return typeof value === "string" && value.length <= 160 && /^\/[a-z0-9/-]*$/u.test(value)
    && Boolean(pageTarget(value, targets) || /^\/writing\/[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(stripLocalePrefix(value)));
}
export function insightsQueries(period: InsightPeriod, now: number, targets: readonly PageTarget[] = []) {
  const start = Math.max(availableStart(now), period === "all" ? 0 : Math.floor(now / dayMs) * dayMs - (period === "7d" ? 6 : 29) * dayMs);
  // Same public population for every count. Content classification is a subset, not another event.
  const allowed = publicPaths(targets).map((path) => `'${path}'`).join(",");
  const paths = `(properties.$pathname IN (${allowed}) OR match(properties.$pathname, '^/(?:en/|es/|tr/|pl/|el/|ru/)?writing/[a-z0-9]+(?:-[a-z0-9]+)*$'))`;
  const where = `timestamp >= '${sqlTime(start)}' AND timestamp <= '${sqlTime(now)}' AND ${scope} AND properties.bts_insights = true AND ${paths}`;
  return { start,
    metrics: `SELECT properties.bts_content_event AS name, properties.bts_content_id AS content_id, count() AS views, min(timestamp) AS first_event, max(timestamp) AS last_event FROM events WHERE ${where} AND properties.bts_content_id IS NOT NULL GROUP BY name, content_id LIMIT 10001`,
    daily: `SELECT toString(toDate(toTimeZone(timestamp, 'UTC'))) AS day, count() AS views FROM events WHERE ${where} AND timestamp >= '${sqlTime(Math.max(start, Math.floor(now / dayMs) * dayMs - 89 * dayMs))}' GROUP BY day ORDER BY day LIMIT 91`,
    summary: `SELECT count() AS views, min(timestamp) AS first_event, max(timestamp) AS last_event FROM events WHERE ${where}`,
    pages: `SELECT properties.$pathname AS path, count() AS views FROM events WHERE ${where} GROUP BY path ORDER BY views DESC, path LIMIT 10001`,
    monthly: `SELECT toString(toStartOfMonth(toDate(toTimeZone(timestamp, 'UTC')))) AS month, count() AS views FROM events WHERE ${where} GROUP BY month ORDER BY month LIMIT 14`,
    countries: `SELECT country, sum(views) AS views FROM (SELECT toDate(toTimeZone(timestamp, 'UTC')) AS day, properties.$geoip_country_code AS country, count() AS views FROM events WHERE ${where} AND properties.bts_reach = true AND properties.$geoip_country_code IS NOT NULL AND timestamp < '${sqlTime(Math.floor(now / dayMs) * dayMs)}' GROUP BY day, country HAVING views >= ${minimumPublicCountryViews}) GROUP BY country ORDER BY views DESC, country LIMIT 250` };
}
const positive = (n: unknown): n is number => typeof n === "number" && Number.isSafeInteger(n) && n > 0;
const nonnegative = (n: unknown): n is number => n === 0 || positive(n);
const utcDay = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/u.test(v) && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v;
const fail = { since: { status: "unavailable", reason: "provider" }, recent: { status: "unavailable", reason: "provider" } } as const;
export function parsePosthogReach(countries: unknown[][], growth: unknown[][], now: number): ReachDataset {
  const q = reachQueries(now);
  if (countries.length > 249 || growth.length > 90 || countries.some((r) => r.length !== 3 || !isReachCountry(r[0]) || !positive(r[1]) || !nonnegative(r[2]) || r[2] > r[1]
    || r[1] < 5 || r[2] > 0 && r[2] < 5 || r[1] - r[2] > 0 && r[1] - r[2] < 5)
    || new Set(countries.map((r) => r[0])).size !== countries.length
    || growth.some((r) => r.length !== 2 || !utcDay(r[0]) || !positive(r[1]) || r[1] < 5 || Date.parse(r[0]) >= q.end || Date.parse(r[0]) < Math.max(q.start, q.end - 90 * dayMs))
    || new Set(growth.map((r) => r[0])).size !== growth.length) return fail;
  if (q.start >= q.end || !countries.length) return { since: { status: "unavailable", reason: "suppressed" }, recent: { status: "unavailable", reason: "suppressed" } };
  function period(name: "since" | "recent", from: number, index: number) {
    const prepared = prepareReachPeriod({ version: 1, source: "posthog-eu", metric: "pageviews", projectId: reachProjectId,
      provenance: "owner-approved-aggregate", publicDisplayApproved: true, routeScope: "public-allowlist-v1",
      periodStart: date(from), periodEnd: date(q.end), retrievedAt: date(now), geography: "partial",
      countries: countries.filter((r) => (r[index] as number) > 0).map((r) => ({ countryCode: r[0], pageViews: r[index] })) }, name, now);
    return prepared.status === "available" ? { ...prepared, growth: growth.filter((r) => Date.parse(r[0] as string) >= from).map((r) => ({ day: r[0] + "T00:00:00.000Z", pageViews: r[1] as number })) } : prepared;
  }
  return { since: period("since", q.start, 1), recent: period("recent", q.recent, 2) };
}
export type PosthogAudienceRows = { summary: unknown[][]; pages: unknown[][]; monthly: unknown[][]; countries: unknown[][] };
export function mergePosthogInsights(legacy: InsightsState, metrics: unknown[][], daily: unknown[][], period: InsightPeriod, now: number,
  audience: PosthogAudienceRows, targets: readonly PageTarget[] = []): InsightsState {
  // A successful AAL2/admin-guarded RPC remains mandatory before querying provider metrics.
  if (legacy.status !== "available") return { status: "unavailable" };
  const q = insightsQueries(period, now, targets);
  if (metrics.length > 10000 || daily.length > 90 || metrics.some((r) => r.length !== 5 || !insightEvents.includes(r[0] as InsightEvent)
    || ["tool_start", "tool_complete"].includes(r[0] as string) || typeof r[1] !== "string"
    || !/^(?:article:[0-9a-f-]{36}|(?:tool|interview|project):[0-9a-f]{32}|community:[a-z-]+)$/u.test(r[1]) || !positive(r[2])
    || [r[3], r[4]].some((t) => typeof t !== "string" || !Number.isFinite(Date.parse(t)) || Date.parse(t) < q.start || Date.parse(t) > now)
    || Date.parse(r[3] as string) > Date.parse(r[4] as string))
    || new Set(metrics.map((r) => r[0] + ":" + r[1])).size !== metrics.length
    || daily.some((r) => r.length !== 2 || !utcDay(r[0]) || !positive(r[1]) || Date.parse(r[0]) < q.start || Date.parse(r[0]) > now)
    || new Set(daily.map((r) => r[0])).size !== daily.length) return { status: "unavailable" };
  const metricTotal = metrics.reduce((sum, r) => sum + (r[2] as number), 0);
  const dailyTotal = daily.reduce((sum, r) => sum + (r[1] as number), 0);
  const { summary, pages, monthly, countries } = audience;
  const total = summary[0]?.[0];
  const validTime = (v: unknown) => typeof v === "string" && Number.isFinite(Date.parse(v)) && Date.parse(v) >= q.start && Date.parse(v) <= now;
  if (summary.length !== 1 || summary[0].length !== 3 || !nonnegative(total)
    || total > 0 && (!validTime(summary[0][1]) || !validTime(summary[0][2]) || Date.parse(summary[0][1] as string) > Date.parse(summary[0][2] as string))
    || pages.length > 10000 || pages.some((r) => r.length !== 2 || !publicInsightPath(r[0], targets) || !positive(r[1]))
    || new Set(pages.map((r) => r[0])).size !== pages.length
    || monthly.length > 13 || monthly.some((r) => r.length !== 2 || !utcDay(r[0]) || !r[0].endsWith("-01") || !positive(r[1])
      || r[0].slice(0, 7) < date(q.start).slice(0, 7) || r[0].slice(0, 7) > date(now).slice(0, 7))
    || new Set(monthly.map((r) => r[0])).size !== monthly.length
    || countries.length > 249 || countries.some((r) => r.length !== 2 || !isReachCountry(r[0]) || !positive(r[1]) || r[1] < minimumPublicCountryViews)
    || new Set(countries.map((r) => r[0])).size !== countries.length) return { status: "unavailable" };
  const sumRows = (rows: unknown[][]) => rows.reduce((sum, r) => sum + (r[1] as number), 0);
  if (!Number.isSafeInteger(metricTotal) || !Number.isSafeInteger(dailyTotal) || metricTotal > total
    || dailyTotal > total || period !== "all" && dailyTotal !== total
    || sumRows(pages) !== total || sumRows(monthly) !== total || sumRows(countries) > total) return { status: "unavailable" };
  const lifecycle = legacy.metrics.filter((m) => m.name === "tool_start" || m.name === "tool_complete");
  // Old page views are never added to provider page views. Retained lifecycle counts stay independent.
  const result: InsightsData = { ...legacy, asOf: date(now), periodStart: date(q.start), periodEnd: date(Math.floor(now / dayMs) * dayMs + dayMs),
    startedAt: [...(lifecycle.length && legacy.startedAt ? [legacy.startedAt] : []), ...(total > 0 ? [date(Date.parse(summary[0][1] as string))] : [])].sort().at(0) ?? null,
    lastEventAt: [...(lifecycle.length && legacy.lastEventAt ? [legacy.lastEventAt] : []), ...(total > 0 ? [date(Date.parse(summary[0][2] as string))] : [])].sort().at(-1) ?? null,
    metrics: [...lifecycle, ...metrics.map((r) => ({ name: r[0] as InsightEvent, contentId: r[1] as string, count: r[2] as number }))],
    daily: daily.map((r) => ({ day: r[0] as string, count: r[1] as number })),
    pageviews: { total, pages: pages.map((r) => ({ path: r[0] as string, count: r[1] as number })),
      monthly: monthly.map((r) => ({ month: r[0] as string, count: r[1] as number })),
      countries: countries.map((r) => ({ code: r[0] as string, count: r[1] as number })) } };
  return result;
}
