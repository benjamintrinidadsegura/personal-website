import "server-only";
import { legacyPageviewsEnabled } from "./pageview-source";

export function firstPartyReachEnabled(environment = process.env) {
  return legacyPageviewsEnabled(environment) && environment.BTS_REACH_ENABLED === "true"
    && firstPartyReachRuntime(environment);
}

/** Keep expiry maintenance available after collection is stopped. */
export function firstPartyReachRuntime(environment = process.env) {
  return environment.VERCEL === "1"
    && environment.VERCEL_ENV === "production"
    && environment.NODE_ENV === "production"
    && environment.SITE_URL === "https://btshq.online";
}
