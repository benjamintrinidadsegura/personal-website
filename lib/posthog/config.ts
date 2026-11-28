import "server-only";
import { firstPartyReachRuntime } from "@/lib/analytics/first-party-config";
import { posthogSelected } from "@/lib/analytics/pageview-source";

export const posthogProjectId = 372870;
export const posthogIngestionHost = "https://eu.i.posthog.com";
export function posthogEnabled(environment = process.env) {
  return posthogSelected(environment) && firstPartyReachRuntime(environment);
}
/** The ingestion token is public SDK configuration. The query key NEVER crosses this boundary. */
export function posthogBrowserConfig(environment = process.env) {
  const token = environment.POSTHOG_PROJECT_TOKEN;
  const reach = environment.BTS_REACH_ENABLED === "true", insights = environment.BTS_INSIGHTS_MODE === "collect";
  return posthogEnabled(environment) && (reach || insights) && token && /^phc_[a-zA-Z0-9]+$/u.test(token)
    ? { token, host: posthogIngestionHost, reach, insights } : null;
}
