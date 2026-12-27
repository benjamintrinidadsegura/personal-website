import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import * as jsx from "react/jsx-runtime";
import type { ReactNode } from "react";
import * as React from "react";
import { loadSource } from "./helpers/load-source";
import { locales } from "../lib/i18n/config";
import { localizeHref } from "../lib/i18n/routing";
import { getGlobalDictionary } from "../data/i18n/global";
import { communityCopy, connectionMapLabel } from "../data/i18n/community";
import { premiumNav } from "../data/i18n/premium";
import { booksCopy } from "../data/i18n/books";
import { communityConnectCopy } from "../data/i18n/community-connect";
import { getMoneyProfileUiCopy } from "../data/money-profile-locales";

for (const locale of locales) {
  test(`${locale}: complete header keeps logical reading order, existing routes and localized community links`, () => {
    const { Header } = loadSource<typeof import("../components/layout/header")>("components/layout/header.tsx", {
      "react/jsx-runtime": jsx,
      "react": React,
      "next/link": { __esModule: true, default: ({ children, ...props }: {children: ReactNode}) => jsx.jsx("a", { ...props, children }) },
      "@/components/account/account-menu": { AccountMenu: () => jsx.jsx("button", {children: "Account"}) },
      "@/components/discovery/discovery-engine": { DiscoveryEngine: () => jsx.jsx("input", {"aria-label": "Search"}) },
      "@/components/i18n/language-switcher": { LanguageSwitcher: () => jsx.jsx("select", {"aria-label": "Language"}) },
      "@/components/i18n/locale-context": { useLocale: () => locale, useLocalizedHref: () => (href: string) => localizeHref(href, locale) },
      "@/data/i18n/premium": { premiumNav },
      "@/data/i18n/books": { booksCopy },
      "@/data/i18n/community-connect": { communityConnectCopy },
      "@/data/i18n/community": { communityCopy, connectionMapLabel },
      "@/data/i18n/global": { getGlobalDictionary },
      "@/data/money-profile-locales": { getMoneyProfileUiCopy },
      "@/lib/scroll-lock": { acquireScrollLock: () => () => {} },
    });
    const html = renderToStaticMarkup(<Header accountState={{} as never}/>);
    assert.deepEqual([...html.matchAll(/data-nav-item="([^"]+)"/g)].slice(0,9).map(m => m[1]), ["home","projects","tools","people","writing","books","community","about","nerd-corner"]);
    assert.ok(html.includes(`href="${localizeHref("/books", locale)}"`));
    assert.ok(html.includes(booksCopy[locale].nav));
    for (const prefix of ["desktop", "mobile"]) {
      const menu = html.match(new RegExp(`<ul id="${prefix}-community-menu"[^>]*>([\\s\\S]*?)</ul>`));
      assert.ok(menu);
      assert.deepEqual([...menu[1].matchAll(/href="([^"]+)"/g)].map(m => m[1]), ["/community#connect", "/world", "/echowall", "/community"].map(href => localizeHref(href, locale)));
      assert.match(html, new RegExp(`aria-expanded="false" aria-controls="${prefix}-community-menu"`));
    }
    const copy = getGlobalDictionary(locale);
    assert.ok(html.includes(copy.nav.people));
    assert.ok(!copy.nav.people.includes(" / "));
    assert.ok(html.includes(localizeHref("/people", locale)));
    assert.ok(html.includes(localizeHref("/about/nerd-corner", locale)));
    assert.ok(html.includes(communityCopy[locale].reach));
    assert.ok(html.includes(premiumNav[locale].join));
  });
}
