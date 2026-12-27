"use client";

import Link from "next/link";
import { useLocale, useLocalizedHref } from "@/components/i18n/locale-context";
import { getGlobalDictionary } from "@/data/i18n/global";
import { booksCopy } from "@/data/i18n/books";
import { communityCopy } from "@/data/i18n/community";

export function Footer() {
  const locale = useLocale();
  const href = useLocalizedHref();
  const copy = getGlobalDictionary(locale);
  return (
    <footer className="border-t border-white/10 bg-[#02080d] px-5 py-10 sm:px-8">
      <nav aria-label={`${booksCopy[locale].nav} / ${communityCopy[locale].community}`} className="mx-auto mb-7 flex max-w-[90rem] flex-wrap gap-6 text-sm text-slate-300">
        <Link className="inline-flex min-h-11 items-center hover:text-[#b7f4df]" href={href("/books")}>{booksCopy[locale].nav}</Link>
        <Link className="inline-flex min-h-11 items-center hover:text-[#b7f4df]" href={href("/community#connect")}>{communityCopy[locale].community}</Link>
      </nav>
      <div className="mx-auto flex max-w-[90rem] flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
        <div><Link href={href("/#home")} className="text-xl font-black text-white">btshq.online</Link><p className="mt-2 text-sm text-slate-400">{copy.footer.owner}</p><nav aria-label={copy.footerNavigation} className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm"><Link href={href("/world")} className="text-slate-300 hover:text-[#35d0e5]">{copy.nav.worldMap}</Link><Link href={href("/#contact")} className="text-slate-300 hover:text-[#35d0e5]">{copy.footer.contact}</Link><Link href={href("/newsletter")} className="text-slate-300 hover:text-[#35d0e5]">Newsletter</Link><Link href={href("/privacy")} className="text-slate-400 hover:text-white">{copy.footer.privacy}</Link><Link href={href("/impressum")} className="text-slate-400 hover:text-white">{copy.footer.imprint}</Link></nav></div>
        <div className="text-left sm:text-right"><p className="font-mono text-xs uppercase tracking-[0.22em] text-[#35d0e5]">{copy.footer.signal}</p><p className="mt-2 text-xs text-slate-400">© {new Date().getFullYear()} · {copy.footer.evolving}</p></div>
      </div>
      <p className="mx-auto mt-10 max-w-[90rem] text-right font-mono text-[10px] tracking-[0.16em] text-slate-400 sm:mt-12">trust in gods plan</p>
    </footer>
  );
}
