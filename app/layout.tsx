import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { headers } from "next/headers";
import { PostHogProvider } from "@/components/analytics/posthog-provider";
import { PostHogConsentNotice } from "@/components/analytics/posthog-consent-notice";
import { PublicDesignShell } from "@/components/layout/public-design-shell";
import "@/app/premium.css";
import "@/app/public-experience.css";
import { posthogBrowserConfig } from "@/lib/posthog/config";
import { legacyPageviewsEnabled } from "@/lib/analytics/pageview-source";
import { isReachCountry } from "@/lib/analytics/country-reach";
import { LocaleProvider } from "@/components/i18n/locale-context";
import { DiscoveryProvider } from "@/components/discovery/discovery-context";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { NavigationFeedback } from "@/components/navigation/navigation-feedback";
import { CanonicalSiteUrlProvider } from "@/components/site/canonical-site-url-context";
import { createDiscoveryItemsWithWriting } from "@/data/discovery-index";
import { PublishedWritingDiscovery } from "@/components/writing/published-writing-discovery";
import { ReachPageView } from "@/components/community/reach-page-view";
import { firstPartyReachEnabled } from "@/lib/analytics/first-party-config";
import { InsightsCollector } from "@/components/insights/collector";
import { insightsCollectionEnabled } from "@/lib/insights/config";
import { localizedInsightTargets } from "@/lib/insights/catalog";
import { getAccountState } from "@/lib/account/state";
import { getLocale } from "@/lib/i18n/server";
import { createLocalizedMetadata } from "@/lib/i18n/metadata";
import { localeDetails, locales } from "@/lib/i18n/config";
import { getGlobalDictionary } from "@/data/i18n/global";
import { getSiteVerificationMetadata } from "@/lib/search-discovery";
import { absoluteSiteUrl, isCanonicalIndexingEnvironment, requireSiteUrl } from "@/lib/site-url";
import "./globals.css";
import "./books-community.css";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const title = "Benjamin Trinidad Segura | Digital HQ";
  const description = getGlobalDictionary(locale).siteDescription;
  const verification = getSiteVerificationMetadata();
  const siteUrl = requireSiteUrl();
  return {
    metadataBase: siteUrl,
    applicationName: "btshq.online",
    manifest: "/manifest.webmanifest",
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
        { url: "/icons/bts-app-icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/icons/bts-app-icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      shortcut: [{ url: "/favicon.ico", type: "image/x-icon" }],
      apple: [{ url: "/icons/bts-apple-touch-icon-180.png", sizes: "180x180", type: "image/png" }],
    },
    ...createLocalizedMetadata({ locale, pathname: "/", title, description }),
    ...(verification ? { verification } : {}),
    ...(!isCanonicalIndexingEnvironment() ? { robots: { index: false, follow: false, noarchive: true } } : {}),
  };
}

export const viewport: Viewport = { themeColor: "#04111b" };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  const siteUrl = requireSiteUrl();
  const accountState = await getAccountState();
  const posthog = posthogBrowserConfig();
  const country = posthog ? (await headers()).get("x-vercel-ip-country") : null;
  const discoveryItems = createDiscoveryItemsWithWriting([]);
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absoluteSiteUrl("/#website", siteUrl),
    url: absoluteSiteUrl("/", siteUrl),
    name: "btshq.online Digital HQ",
    description: getGlobalDictionary(locale).siteDescription,
    inLanguage: locales.map((candidate) => localeDetails[candidate].htmlLang),
    publisher: { "@id": absoluteSiteUrl("/about#benjamin", siteUrl) },
  };
  return (
    <html lang={localeDetails[locale].htmlLang} data-scroll-behavior="adaptive">
      <body className="min-h-full">
        <NavigationFeedback />
        {firstPartyReachEnabled() && <Suspense fallback={null}><ReachPageView /></Suspense>}
        {insightsCollectionEnabled() && <Suspense fallback={null}><InsightsCollector targets={localizedInsightTargets()} lifecycleOnly={!legacyPageviewsEnabled()} /></Suspense>}
        <PostHogProvider config={posthog} country={isReachCountry(country) ? country : null} targets={localizedInsightTargets()}>
        <LocaleProvider locale={locale}>
          <PublicDesignShell>
          <CanonicalSiteUrlProvider canonicalSiteUrl={siteUrl.origin}>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd).replace(/</gu, "\\u003c") }} />
            <a className="skip-link" href="#main-content">
              {getGlobalDictionary(locale).skipLink}
            </a>
            <DiscoveryProvider items={discoveryItems} writingStatus="loading">
              <Header accountState={accountState} />
              <Suspense fallback={null}><PublishedWritingDiscovery locale={locale} /></Suspense>
              <main id="main-content">{children}</main>
            </DiscoveryProvider>
            <Footer />
            {posthog && <Suspense fallback={null}><PostHogConsentNotice locale={locale} /></Suspense>}
          </CanonicalSiteUrlProvider>
          </PublicDesignShell>
        </LocaleProvider>
        </PostHogProvider>
      </body>
    </html>
  );
}
