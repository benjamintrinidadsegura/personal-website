/** Selecting a replacement fails closed even if its credentials are unavailable. */
export function legacyPageviewsEnabled(environment: Record<string, string | undefined> = process.env) {
  return !environment.BTS_PAGEVIEW_SOURCE || environment.BTS_PAGEVIEW_SOURCE === "first-party";
}
export function posthogSelected(environment: Record<string, string | undefined> = process.env) { return environment.BTS_PAGEVIEW_SOURCE === "posthog"; }
