"use client";
import { Suspense, createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { PostHog } from "posthog-js";
import { canCapture, pageProperties, pageTarget, posthogChoiceEvent, sdkConfig, type PageTarget, type PostHogConsent } from "@/lib/posthog/contract";
import { readPageConsent, savePageConsent } from "@/lib/posthog/consent";

export function posthogConsent(): PostHogConsent {
  try { return readPageConsent(sessionStorage); }
  catch { return { reach: false, insights: false }; }
}
export function setPosthogConsent(purpose: keyof PostHogConsent, allowed: boolean) {
  try { const saved = savePageConsent(sessionStorage, { purpose, allowed }); window.dispatchEvent(new Event(posthogChoiceEvent)); return saved; } catch { return false; }
}
export function setPosthogPageConsent(allowed: boolean) {
  try { const saved = savePageConsent(sessionStorage, allowed); window.dispatchEvent(new Event(posthogChoiceEvent)); return saved; } catch { return false; }
}
function browserState() {
  return { origin: location.origin, path: location.pathname, search: location.search, visible: document.visibilityState === "visible",
    dnt: navigator.doNotTrack, gpc: !!(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl,
    automated: navigator.webdriver || /bot|crawler|spider|preview/iu.test(navigator.userAgent) };
}
const CaptureContext = createContext<((target: PageTarget) => void) | null>(null);
/** No SDK download or initialization until a new, provider-specific tab consent is present. */
export function PostHogProvider({ config, country, targets, children }: {
  config: { token: string; host: string; reach: boolean; insights: boolean } | null; country: string | null; targets: PageTarget[]; children: ReactNode;
}) {
  const sdk = useRef<Promise<PostHog> | null>(null);
  const currentTarget = useRef<PageTarget | null>(null);
  const path = usePathname();
  const navigation = useRef<{ path: string; sent: boolean }>({ path: "", sent: false });
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => { if (navigation.current.path !== path) navigation.current = { path, sent: false }; }, [path]);
  const capture = useCallback(async (target: PageTarget) => {
    const consent = () => { const choice = posthogConsent(); return { reach: !!config?.reach && choice.reach, insights: !!config?.insights && choice.insights }; };
    if (!config || !canCapture(browserState(), consent(), target)) return;
    const path = location.pathname;
    if (navigation.current.path !== path) navigation.current = { path, sent: false };
    const entry = navigation.current;
    if (entry.sent) return;
    entry.sent = true;
    try {
      if (!sdk.current) sdk.current = import("posthog-js").then(({ PostHog }) => {
        if (!alive.current || !canCapture(browserState(), consent(), target)) throw new Error("Measurement stopped");
        const client = new PostHog();
        client.init(config.token, sdkConfig(config.host, () => alive.current
          && canCapture(browserState(), consent(), currentTarget.current)));
        return client;
      }).catch((error: unknown) => { sdk.current = null; throw error; });
      const client = await sdk.current;
      if (!alive.current || navigation.current !== entry || !canCapture(browserState(), consent(), target)) { entry.sent = false; return; }
      // Each view gets a fresh random identity. No identifier can link a browsing history.
      currentTarget.current = target;
      const eventId = crypto.randomUUID();
      client.capture("$pageview", { ...pageProperties(target, consent(), country), distinct_id: eventId, bts_event_id: eventId });
    } catch { entry.sent = false; /* Analytics must never interrupt the product. */ }
  }, [config, country]);
  return <CaptureContext.Provider value={capture}><Suspense fallback={null}><PublicPageViews targets={targets} /></Suspense>{children}</CaptureContext.Provider>;
}
function usePageView(target: PageTarget | null) {
  const capture = useContext(CaptureContext);
  const path = usePathname(), search = useSearchParams().toString();
  const href = target?.href, id = target?.id, event = target?.event;
  useEffect(() => {
    if (!capture || !href) return;
    const record = () => { void capture({ href, id, event }); };
    record(); window.addEventListener(posthogChoiceEvent, record); document.addEventListener("visibilitychange", record);
    return () => { window.removeEventListener(posthogChoiceEvent, record); document.removeEventListener("visibilitychange", record); };
  }, [capture, href, id, event, path, search]);
}
function PublicPageViews({ targets }: { targets: PageTarget[] }) { const path = usePathname(); usePageView(pageTarget(path, targets)); return null; }
/** Rendered only after the server has resolved a published article. Never classify arbitrary slug URLs. */
export function PostHogArticleView({ contentId }: { contentId: string }) { const path = usePathname(); usePageView({ href: path, id: contentId, event: "article_view" }); return null; }
