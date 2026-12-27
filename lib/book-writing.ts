import { bookWritingReferences, type PublishedBookSlug } from "@/data/book-editorial";
import type { Book } from "@/data/books";
import type { PublicWritingSummary } from "@/types/writing";

/** Curated references are never sufficient: resolve only from the current public reader. */
export function resolveBookWriting(book: Book, articles: readonly PublicWritingSummary[]): PublicWritingSummary[] {
  if (book.status !== "published" || !Object.hasOwn(bookWritingReferences, book.slug)) return [];
  return bookWritingReferences[book.slug as PublishedBookSlug].flatMap(slug => {
    const article = articles.find(article => article.slug === slug);
    return article ? [article] : [];
  });
}
