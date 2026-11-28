import { posthogConsentKeys, type PostHogConsent } from "./contract";

export const posthogDecisionKey = "btshq-posthog-decision-v1";
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export function readPageConsent(store: Store): PostHogConsent {
  try { return { reach: store.getItem(posthogConsentKeys.reach) === "yes", insights: store.getItem(posthogConsentKeys.insights) === "yes" }; }
  catch { return { reach: false, insights: false }; }
}
export function hasPageDecision(store: Store) {
  try { const value = store.getItem(posthogDecisionKey); const choice = readPageConsent(store);
    return ["accepted", "declined", "custom"].includes(value ?? "") || choice.reach || choice.insights; } catch { return false; }
}
/** Commit the complete choice before one notification. Accept never enables Tool lifecycle. */
export function savePageConsent(store: Store, value: boolean | { purpose: keyof PostHogConsent; allowed: boolean }) {
  try {
    const choice = typeof value === "boolean" ? { reach: value, insights: value } : { ...readPageConsent(store), [value.purpose]: value.allowed };
    for (const purpose of ["reach", "insights"] as const) {
      if (choice[purpose]) store.setItem(posthogConsentKeys[purpose], "yes"); else store.removeItem(posthogConsentKeys[purpose]);
    }
    store.setItem(posthogDecisionKey, typeof value === "boolean" ? value ? "accepted" : "declined" : "custom");
    return true;
  } catch {
    for (const key of Object.values(posthogConsentKeys)) { try { store.removeItem(key); } catch { /* Fail closed when storage is unavailable. */ } }
    return false;
  }
}
