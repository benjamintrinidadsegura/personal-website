import { getAmazonDestination, type Book } from "@/data/books";
import { bookAuthorCopy } from "@/data/i18n/book-author";
import { booksCopy } from "@/data/i18n/books";
import type { Locale } from "@/lib/i18n/config";

export function BookPurchaseActions({ book, locale, sample = false }: { book: Book; locale: Locale; sample?: boolean }) {
  if (book.status !== "published") return null;
  const amazon = getAmazonDestination(book);
  const c = bookAuthorCopy[locale], b = booksCopy[locale];
  return <div data-book-purchase-actions>
    <div className="book-detail-actions">
      {amazon && <a className="premium-button" href={amazon.url} target="_blank" rel="noopener noreferrer" data-amazon-destination={amazon.kind} aria-label={`${c.amazonFallback}: ${book.title} (${b.amazon}, ${b.external})`}>{c.amazonFallback}<span aria-hidden="true"> ↗</span></a>}
      <a className={sample ? "premium-button premium-button-outline" : "book-detail-link"} href={book.publication.url} target="_blank" rel="noopener noreferrer" aria-label={`${c.bodBuy}: ${book.title} (${b.external})`}>{c.bodBuy}<span aria-hidden="true"> ↗</span></a>
      {sample && <a className="book-detail-link" href={book.sample.url} target="_blank" rel="noopener noreferrer">{b.sample}<span aria-hidden="true"> ↗</span><span className="sr-only"> ({b.external})</span></a>}
    </div>
    {amazon?.kind === "author-storefront" && <p className={sample ? "books-edition-note" : "mt-2 text-xs leading-6 opacity-80"}>{c.amazonFallbackNote}</p>}
  </div>;
}
