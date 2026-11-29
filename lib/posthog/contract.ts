import type { PostHogConfig, CaptureResult } from "posthog-js";
import { createPublicPageViewAllowlist } from "@/lib/analytics/public-page-view";
import { isReachCountry } from "@/lib/analytics/country-reach";
import type { InsightTarget } from "@/lib/insights/contract";
import { stripLocalePrefix } from "@/lib/i18n/routing";

export const posthogChoiceEvent = "btshq-posthog-choice";
export const posthogConsentKeys = { reach: "btshq-posthog-reach-v1", insights: "btshq-posthog-insights-v1" } as const;
export type PostHogConsent = { reach: boolean; insights: boolean };
export type PageTarget = { href: string; id?: string; event?: InsightTarget["event"] };
const editorial = createPublicPageViewAllowlist();
export function pageTarget(path: string, targets: readonly PageTarget[]): PageTarget | null {
  if (!path.startsWith("/") || /[?#%\\\s]/u.test(path)) return null;
  const local = stripLocalePrefix(path);
  if (/^\/(?:admin|account|auth|login|signin|signup|api|_next)(?:\/|$)/u.test(local)
    || ["/life-alignment/invite", "/life-alignment/session", "/life-alignment/sessions", "/life-alignment/partner/shared-device"]
      .some((prefix) => local === prefix || local.startsWith(prefix + "/"))) return null;
  return targets.find((target) => target.href === path && !target.href.includes("#"))
    ?? (editorial.has(path) ? { href: path } : null);
}
export function canCapture(input: { origin: string; path: string; search: string; visible: boolean; dnt: string | null; gpc: boolean; automated: boolean }, consent: PostHogConsent, target: PageTarget | null) {
  return input.origin === "https://btshq.online" && !input.search && input.visible && !input.automated
    && input.dnt !== "1" && !input.gpc && (consent.reach || consent.insights) && target?.href === input.path;
}
export function pageProperties(target: PageTarget, consent: PostHogConsent, country: string | null) {
  return { bts_source: "posthog-eu-v1", bts_environment: "production", $host: "btshq.online",
    $pathname: target.href, $current_url: "https://btshq.online" + target.href,
    bts_reach: consent.reach, bts_insights: consent.insights,
    ...(consent.insights && target.id && target.event ? { bts_content_id: target.id, bts_content_event: target.event } : {}),
    $geoip_disable: true, $process_person_profile: false,
    ...(consent.reach && isReachCountry(country) ? { $geoip_country_code: country } : {}),
  };
}
/** Rebuild the whole payload; SDK defaults, referrers, sessions and user properties cannot leak. */
export function minimizeEvent(event: CaptureResult | null, allowed: () => boolean): CaptureResult | null {
  if (!event || event.event !== "$pageview" || !allowed()) return null;
  const p = event.properties;
  if (p.bts_source !== "posthog-eu-v1" || p.bts_environment !== "production"
    || typeof p.$pathname !== "string" || /[?#%\\\s]/u.test(p.$pathname)
    || !/^\/[a-z0-9/-]*$/u.test(p.$pathname) || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/u.test(p.bts_event_id ?? "")) return null;
  const target: PageTarget = { href: p.$pathname, ...(p.bts_insights === true
    && typeof p.bts_content_id === "string" && /^(?:article:[0-9a-f-]{36}|(?:tool|interview|project):[0-9a-f]{32}|community:[a-z-]+)$/u.test(p.bts_content_id)
    && ["article_view", "tool_view", "interview_view", "project_view", "community_view", "public_content_open"].includes(p.bts_content_event)
    ? { id: p.bts_content_id, event: p.bts_content_event } : {}) };
  return { event: "$pageview", uuid: p.bts_event_id, timestamp: event.timestamp,
    // The SDK requires its public project token after before_send; no server read key is available here.
    properties: { ...pageProperties(target, { reach: p.bts_reach === true, insights: p.bts_insights === true }, p.$geoip_country_code), distinct_id: p.bts_event_id,
      ...(typeof p.token === "string" ? { token: p.token } : {}) } };
}
export function sdkConfig(host: string, allowed: () => boolean): Partial<PostHogConfig> {
  return { api_host: host, ui_host: "https://eu.posthog.com", persistence: "memory", disable_persistence: true,
    autocapture: false, capture_pageview: false, capture_pageleave: false, rageclick: false,
    person_profiles: "never", disable_session_recording: true, enable_heatmaps: false,
    capture_performance: false, capture_exceptions: false, disable_surveys: true,
    disable_external_dependency_loading: true, advanced_disable_flags: true,
    save_referrer: false, save_campaign_params: false, disable_scroll_properties: true,
    respect_dnt: true, request_batching: false, internal_or_test_user_hostname: null,
    before_send: (event) => minimizeEvent(event, allowed) };
}
