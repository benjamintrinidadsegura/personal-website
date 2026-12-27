import { NextResponse } from "next/server";
import { getBook } from "@/data/books";
import { booksCopy } from "@/data/i18n/books";
import { getErrorDictionary } from "@/data/i18n/errors";
import { localeDetails, type Locale } from "@/lib/i18n/config";
import { localizeHref } from "@/lib/i18n/routing";

const escapeHtml = (text: string) => text.replace(/[&<>"']/gu, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]!);

/** Only unknown public book routes. Leave every existing route and policy alone. */
export function missingBookResponse(pathname: string, locale: Locale): NextResponse | null {
  if (!pathname.startsWith("/books/") || getBook(pathname.slice("/books/".length))) return null;
  const c = getErrorDictionary(locale);
  // Return before the shared layout streams; no untrusted pathname enters HTML.
  const html = `<!doctype html><html lang="${localeDetails[locale].htmlLang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>${escapeHtml(c.notFound)} | BTSHQ</title><style>body{margin:0;background:#041923;color:#f7f8f5;font:1rem/1.8 system-ui,sans-serif}main{max-width:48rem;margin:12vh auto;padding:2rem}small{color:#f2a477}h1{font-size:clamp(2rem,7vw,4rem);line-height:1.1;letter-spacing:-.04em}p{color:#ccdedf}a{display:inline-flex;align-items:center;min-height:44px;padding:.5rem 1.5rem;margin-top:1rem;border-radius:999px;background:#b7f4df;color:#041923;text-decoration:none;font-weight:700}a:focus-visible{outline:2px solid #f2a477;outline-offset:5px}</style></head><body><main><small>404 / BTSHQ</small><h1>${escapeHtml(c.missingTitle)}</h1><p>${escapeHtml(c.missingBody)}</p><a href="${localizeHref("/books", locale)}">${escapeHtml(booksCopy[locale].back)} →</a></main></body></html>`;
  return new NextResponse(html, { status: 404, headers: {
    "Content-Type": "text/html; charset=utf-8", "Content-Language": locale,
    "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow",
  } });
}
