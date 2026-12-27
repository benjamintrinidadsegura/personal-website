"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AccountMenu } from "@/components/account/account-menu";
import { DiscoveryEngine } from "@/components/discovery/discovery-engine";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { premiumNav } from "@/data/i18n/premium";
import { booksCopy } from "@/data/i18n/books";
import { communityConnectCopy } from "@/data/i18n/community-connect";
import { useLocale, useLocalizedHref } from "@/components/i18n/locale-context";
import { communityCopy, connectionMapLabel } from "@/data/i18n/community";
import { getGlobalDictionary } from "@/data/i18n/global";
import { getMoneyProfileUiCopy } from "@/data/money-profile-locales";
import type { AccountState } from "@/lib/account/state";
import { acquireScrollLock } from "@/lib/scroll-lock";

type NavigationLink = {
  id: string;
  label: string;
  href: string;
};

type NavigationItem = NavigationLink & {
  children?: NavigationLink[];
};

export function Header({ accountState }: { accountState: AccountState }) {
  const locale = useLocale();
  const localizedHref = useLocalizedHref();
  const copy = getGlobalDictionary(locale);
  const moneyCopy = getMoneyProfileUiCopy(locale);
  const navigation: NavigationItem[] = [
    { id: "home", label: premiumNav[locale].discover, href: localizedHref("/#home") },
    { id: "people", label: copy.nav.people, href: localizedHref("/people") },
    { id: "writing", label: copy.nav.writing, href: localizedHref("/writing") },
    { id: "books", label: booksCopy[locale].nav, href: localizedHref("/books") },
    {
      id: "community", label: communityCopy[locale].community, href: localizedHref("/community"),
      children: [
        { id: "community-connect", label: communityConnectCopy[locale].eyebrow, href: localizedHref("/community#connect") },
        { id: "connection-map", label: connectionMapLabel[locale], href: localizedHref("/world") },
        { id: "echo-wall", label: "EchoWall", href: localizedHref("/echowall") },
        { id: "global-reach", label: communityCopy[locale].reach, href: localizedHref("/community") },
      ],
    },
    { id: "about", label: copy.nav.about, href: localizedHref("/about") },
    {
      id: "projects", label: copy.nav.projects, href: localizedHref("/#building"),
      children: [
        { id: "all-projects", label: copy.nav.allProjects, href: localizedHref("/#building") },
        { id: "goatrecrutainer", label: "GOATRECRUTAINER", href: localizedHref("/projects/goatrecrutainer") },
        { id: "ratecom", label: "RateCom", href: localizedHref("/projects/ratecom") },
      ],
    },
    {
      id: "insights", label: copy.nav.insights, href: localizedHref("/#pulse"),
      children: [
        { id: "pulse", label: copy.nav.pulse, href: localizedHref("/#pulse") },
        { id: "quote", label: copy.nav.quote, href: localizedHref("/#quote") },
        { id: "writing", label: copy.nav.writing, href: localizedHref("/writing") },
        { id: "people", label: copy.nav.people, href: localizedHref("/people") },
        { id: "community", label: communityCopy[locale].community, href: localizedHref("/community") },
        { id: "world-map", label: connectionMapLabel[locale], href: localizedHref("/world") },
      ],
    },
    {
      id: "tools", label: copy.nav.tools, href: localizedHref("/find-your-next-step"),
      children: [
        { id: "life-alignment", label: "Life Alignment", href: localizedHref("/life-alignment") },
        { id: "fyns", label: "Find Your Next Step", href: localizedHref("/find-your-next-step") },
        { id: "personal-advantage", label: "What's Your Unfair Advantage?", href: localizedHref("/tools/personal-advantage") },
        { id: "money-profile", label: moneyCopy.publicTitle, href: localizedHref("/tools/money-profile") },
        { id: "echowall", label: "EchoWall", href: localizedHref("/echowall") },
      ],
    },
    { id: "partners", label: copy.nav.partners, href: localizedHref("/#contact") },
    { id: "contact", label: copy.nav.contact, href: localizedHref("/#contact") },
    { id: "nerd-corner", label: copy.nav.nerdCorner, href: localizedHref("/about/nerd-corner") },
    { id: "feedback", label: copy.nav.feedback, href: localizedHref("/#feedback") },
  ];
  const primaryOrder = ["home", "projects", "tools", "people", "writing", "books", "community", "about", "nerd-corner"];
  const orderedNavigation = [...navigation].sort((a, b) =>
    (primaryOrder.includes(a.id) ? primaryOrder.indexOf(a.id) : 99) -
    (primaryOrder.includes(b.id) ? primaryOrder.indexOf(b.id) : 99));
  const [open, setOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileDropdown, setMobileDropdown] = useState<string | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const mobileMenu = useRef<HTMLElement>(null);
  const desktopNavigation = useRef<HTMLElement>(null);
  const dropdownButtons = useRef<Record<string, HTMLButtonElement | null>>({});
  const mobileDropdownButtons = useRef<Record<string, HTMLButtonElement | null>>({});

  const closeMenu = () => {
    setOpen(false);
    setMobileDropdown(null);
    window.requestAnimationFrame(() => menuButton.current?.focus());
  };

  const closeDropdown = useCallback((returnFocus = false) => {
    const activeDropdown = openDropdown;
    setOpenDropdown(null);
    if (returnFocus && activeDropdown) {
      window.requestAnimationFrame(() => dropdownButtons.current[activeDropdown]?.focus());
    }
  }, [openDropdown]);

  const handleDiscoveryOpen = useCallback(() => {
    setOpen(false);
    setOpenDropdown(null);
    setAccountOpen(false);
  }, []);

  useEffect(() => {
    const closeHiddenMenus = () => {
      if (!mobileMenu.current?.getClientRects().length) {
        setOpen(false);
        setMobileDropdown(null);
      }
      if (!desktopNavigation.current?.getClientRects().length) setOpenDropdown(null);
    };
    window.addEventListener("resize", closeHiddenMenus);
    return () => window.removeEventListener("resize", closeHiddenMenus);
  }, []);

  useEffect(() => {
    if (!open) return;
    const releaseScrollLock = acquireScrollLock();
    const getFocusable = () => Array.from(mobileMenu.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), select") ?? [])
      .filter((element) => element.getClientRects().length > 0);
    if (!mobileMenu.current?.contains(document.activeElement)) getFocusable()[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (mobileDropdown) {
          const trigger = mobileDropdownButtons.current[mobileDropdown];
          setMobileDropdown(null);
          trigger?.focus();
          return;
        }
        closeMenu();
        return;
      }
      const focusable = getFocusable();
      if (event.key !== "Tab" || !focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      releaseScrollLock();
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, mobileDropdown]);

  useEffect(() => {
    if (!openDropdown) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!desktopNavigation.current?.contains(event.target as Node)) closeDropdown();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDropdown(true);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeDropdown, openDropdown]);

  return (
    <header data-public-header data-scroll-lock-compensate className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#04111b]/88 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-[110rem] items-center gap-2 px-5 sm:px-8 lg:grid lg:grid-cols-[auto_minmax(8rem,20rem)_auto_auto_auto] lg:gap-2 xl:gap-4">
        <Link href={localizedHref("/#home")} className="mr-auto flex shrink-0 items-center gap-3 text-lg font-black tracking-tight lg:mr-0" aria-label={copy.homeLabel}>
          <span className="grid h-8 w-8 place-items-center rounded-full border border-[#35d0e5]/40 text-[10px] tracking-widest text-[#35d0e5]">BTS</span>
          <span>Digital HQ</span>
        </Link>
        <DiscoveryEngine onOpen={handleDiscoveryOpen} />
        <nav ref={desktopNavigation} aria-label={copy.mainNavigation} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {orderedNavigation.map((item) => (
              <li key={item.id} data-nav-item={item.id} className={`relative ${["home", "people", "writing"].includes(item.id) ? "premium-nav-extra" : ""}`}>
                {item.children ? (
                  <>
                    <button
                      ref={(node) => { dropdownButtons.current[item.id] = node; }}
                      type="button"
                      className="flex items-center gap-1 rounded-full px-2.5 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#35d0e5] xl:px-3 xl:text-sm"
                      aria-expanded={openDropdown === item.id}
                      aria-controls={`desktop-${item.id}-menu`}
                      onClick={() => {
                        setAccountOpen(false);
                        setOpenDropdown((current) => current === item.id ? null : item.id);
                      }}
                      onKeyDown={(event) => {
                        if (event.key !== "ArrowDown") return;
                        event.preventDefault();
                        setAccountOpen(false);
                        setOpenDropdown(item.id);
                        window.requestAnimationFrame(() => {
                          document.querySelector<HTMLElement>(`#desktop-${item.id}-menu a`)?.focus();
                        });
                      }}
                    >
                      {item.label}
                      <span aria-hidden="true" className={`text-[10px] transition-transform ${openDropdown === item.id ? "rotate-180" : ""}`}>⌄</span>
                    </button>
                    <ul
                      id={`desktop-${item.id}-menu`}
                      hidden={openDropdown !== item.id}
                      className="absolute left-0 top-full mt-2 min-w-52 rounded-2xl border border-white/10 bg-[#071824]/95 p-2 shadow-2xl backdrop-blur-xl"
                    >
                      {item.children.map((child) => (
                        <li key={child.id}>
                          <Link
                            className="block rounded-xl px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-[#35d0e5]"
                            href={child.href}
                            onClick={() => closeDropdown()}
                          >
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <Link className="rounded-full px-2.5 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#35d0e5] xl:px-3 xl:text-sm" href={item.href} onClick={() => closeDropdown()}>{item.id==="home"?premiumNav[locale].discover:item.label}</Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <Link className="premium-header-join" href={localizedHref("/community")}>{premiumNav[locale].join}<span aria-hidden="true"> →</span></Link>
        <div className="hidden lg:block"><LanguageSwitcher /></div>
        <AccountMenu
          initialState={accountState}
          open={accountOpen}
          setOpen={setAccountOpen}
          onOpening={() => setOpenDropdown(null)}
        />
        <button ref={menuButton} type="button" className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#35d0e5] lg:hidden" aria-controls="mobile-navigation" aria-expanded={open} aria-label={open ? copy.menuClose : copy.menuOpen} onClick={() => open ? closeMenu() : setOpen(true)}>
          <span aria-hidden="true" className="text-xl leading-none">{open ? "×" : "≡"}</span>
        </button>
      </div>
      <nav ref={mobileMenu} id="mobile-navigation" aria-label={copy.mobileNavigation} hidden={!open} className="h-[calc(100svh-5rem)] overflow-y-auto border-t border-white/10 bg-[#04111b] px-5 py-6 lg:hidden">
        <p className="mb-5 text-xs font-black uppercase tracking-[0.3em] text-[#35d0e5]">{copy.hqNavigation}</p>
        <ul className="grid gap-2">
          {orderedNavigation.map((item, index) => (
            <li key={item.id} className="border-b border-white/10 pb-2 last:border-0">
              {item.children ? (
                <div className="rounded-2xl bg-white/[0.025] p-2">
                  <button type="button"
                    ref={(node) => { mobileDropdownButtons.current[item.id] = node; }}
                    className="flex min-h-11 w-full items-center gap-4 rounded-xl px-3 text-left text-lg font-bold text-white focus-visible:outline-2 focus-visible:outline-[#35d0e5]"
                    aria-expanded={mobileDropdown === item.id}
                    aria-controls={`mobile-${item.id}-menu`}
                    onClick={() => setMobileDropdown((current) => current === item.id ? null : item.id)}>
                    <span className="font-mono text-xs text-slate-500">{String(index + 1).padStart(2, "0")}</span>
                    {item.label}
                    <span aria-hidden="true" className="ml-auto">{mobileDropdown === item.id ? "−" : "+"}</span>
                  </button>
                  <ul id={`mobile-${item.id}-menu`} hidden={mobileDropdown !== item.id} className="ml-8 grid gap-1 border-l border-[#35d0e5]/30 pl-3">
                    {item.children.map((child) => (
                      <li key={child.id}>
                        <Link className="flex min-h-11 items-center rounded-xl px-3 py-2 font-semibold text-slate-300 transition hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-[#35d0e5]" href={child.href} onClick={closeMenu}>{child.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <Link className="flex min-h-12 items-center gap-4 rounded-xl px-4 py-3 text-lg font-bold text-slate-200 transition hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-[#35d0e5]" href={item.href} onClick={closeMenu}>
                  <span className="font-mono text-xs text-slate-500">{String(index + 1).padStart(2, "0")}</span>
                  {item.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
        <Link className="premium-button mt-5" href={localizedHref("/community")} onClick={closeMenu}>{premiumNav[locale].join}<span aria-hidden="true"> →</span></Link>
        <LanguageSwitcher mobile onNavigate={closeMenu} />
        <AccountMenu initialState={accountState} mobile active={open} onNavigate={closeMenu} />
      </nav>
    </header>
  );
}
