import Link from "next/link";
import type { PosthogPageviews } from "@/lib/insights/read";
import type { InsightTarget } from "@/lib/insights/contract";
import { stripLocalePrefix } from "@/lib/i18n/routing";

const number = (value: number) => new Intl.NumberFormat("de-DE").format(value);
const panel = "min-w-0 rounded-2xl border border-white/15 bg-[#102534] p-5 sm:p-6";
const pages: Record<string, string> = { "/": "Startseite", "/about": "Über mich", "/people": "People", "/world": "Connection Map", "/writing": "Writing", "/echowall": "EchoWall", "/community": "Community", "/projects": "Projekte" };

/** Aggregate-only server component. Paths are validated before this boundary. */
export function InsightsAudience({ data, catalog }: { data: PosthogPageviews; catalog: InsightTarget[] }) {
  return <div className="mt-8 grid gap-5 lg:grid-cols-2">
    <section aria-labelledby="public-pages-title" className={`${panel} lg:col-span-2`}>
      <h2 id="public-pages-title" className="text-2xl font-bold text-[#f1ede5]">Meistgesehene öffentliche Seiten</h2>
      <p className="mt-2 text-sm leading-6 text-slate-300">Bis zu 20 Seiten im gewählten Zeitraum, einschließlich Übersichtsseiten ohne Inhalts-ID. Inhaltsaufrufe sind darin enthalten und werden nicht nochmals addiert. Sprachversionen bleiben als eigene Seiten sichtbar.</p>
      {!data.pages.length ? <p className="mt-4 text-slate-300">Keine gemessenen Seitenaufrufe im Zeitraum.</p> : <ol className="mt-4 divide-y divide-white/10">{data.pages.slice(0, 20).map(({ path, count }, index) => {
        const canonical = stripLocalePrefix(path);
        const title = catalog.find((item) => item.href === canonical)?.title ?? pages[canonical] ?? canonical;
        return <li key={path} className="flex min-w-0 items-start justify-between gap-4 py-3"><div className="min-w-0"><Link href={path} className="inline-flex min-h-11 max-w-full items-center break-words text-[#a8dce8] underline underline-offset-4 [overflow-wrap:anywhere]"><span className="mr-2 text-[#e7c48c]">{index + 1}.</span>{title}</Link><p className="break-all text-xs text-slate-300">{path}</p></div><span className="shrink-0 py-3 font-semibold tabular-nums text-[#f1ede5]">{number(count)}<span className="sr-only"> Seitenaufrufe</span></span></li>;
      })}</ol>}
    </section>
    <section aria-labelledby="monthly-views-title" className={panel}>
      <h2 id="monthly-views-title" className="text-2xl font-bold text-[#f1ede5]">Monatliche Entwicklung</h2>
      <p className="mt-2 text-sm leading-6 text-slate-300">Öffentliche Seitenaufrufe nach UTC-Monat innerhalb des gewählten Zeitraums. Randmonate und der aktuelle Monat können unvollständig sein.</p>
      <table className="mt-4 w-full text-left text-sm"><caption className="sr-only">Monatliche öffentliche Seitenaufrufe</caption><thead className="text-[#a8dce8]"><tr><th scope="col" className="py-3">Monat (UTC)</th><th scope="col" className="py-3 text-right">Seitenaufrufe</th></tr></thead><tbody>{data.monthly.map(({ month, count }) => <tr key={month} className="border-t border-white/10 text-slate-200"><th scope="row" className="py-3 font-normal">{new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(month))}</th><td className="text-right tabular-nums">{number(count)}</td></tr>)}</tbody></table>
      {!data.monthly.length && <p className="mt-3 text-slate-300">Keine gemessenen Monatswerte.</p>}
    </section>
    <section aria-labelledby="insights-countries-title" className={panel}>
      <h2 id="insights-countries-title" className="text-2xl font-bold text-[#f1ede5]">Länder mit freigegebenen Messwerten</h2>
      <p className="mt-2 text-sm leading-6 text-slate-300">Nur mit zusätzlicher Reach-Einwilligung und gültiger Länderangabe. Wie bei Global Reach: abgeschlossene UTC-Länder/Tag-Zellen mit mindestens fünf Aufrufen. Diese Teilmenge entspricht nicht dem Gesamttotal.</p>
      {data.countries.length ? <dl className="mt-4 divide-y divide-white/10">{data.countries.map(({ code, count }) => <div key={code} className="flex items-center justify-between gap-4 py-3"><dt className="text-slate-200">{new Intl.DisplayNames(["de"], { type: "region" }).of(code) ?? code} <span className="text-xs text-slate-400">{code}</span></dt><dd className="font-semibold tabular-nums text-[#f1ede5]">{number(count)}</dd></div>)}</dl> : <p className="mt-4 text-slate-300">Noch keine Länderwerte oberhalb der Freigabeschwelle im Zeitraum. Fehlende oder unterdrückte Werte sind keine bestätigte Null.</p>}
    </section>
  </div>;
}
