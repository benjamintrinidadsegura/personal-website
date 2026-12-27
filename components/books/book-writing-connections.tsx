import Link from "next/link";
import type { Book } from "@/data/books";
import { bookAuthorCopy } from "@/data/i18n/book-author";
import { resolveBookWriting } from "@/lib/book-writing";
import type { Locale } from "@/lib/i18n/config";
import { localizeHref } from "@/lib/i18n/routing";
import { getPublishedWritingResult } from "@/lib/writing/queries";

export async function BookWritingConnections({ book, locale }: { book: Book; locale: Locale }) {
  if (book.status !== "published") return null;
  const result = await getPublishedWritingResult(locale);
  const articles = resolveBookWriting(book, result.data);
  const c = bookAuthorCopy[locale];
  if (!articles.length) return result.status === "unavailable"
    ? <p className="books-edition-note">{c.writingUnavailable} <Link className="underline" href={localizeHref("/writing", locale)}>Writing →</Link></p>
    : null;
  return <section className="books-related" aria-label={c.relatedWriting} data-book-writing>
    <h2 className="premium-eyebrow">{c.relatedWriting}</h2><div>{articles.map(article => <Link key={article.slug} href={localizeHref(`/writing/${article.slug}`, article.language)}><span><small>{article.language.toUpperCase()}</small><strong className="mt-2 block" lang={article.language}>{article.title}</strong></span><span aria-hidden="true">↗</span></Link>)}</div>
  </section>;
}
