import type { Book } from "@/data/books";
import { bookAuthor } from "@/data/books";
import { booksCopy, bookSummary } from "@/data/i18n/books";
import type { Locale } from "@/lib/i18n/config";
import { localizeHref } from "@/lib/i18n/routing";
import { absoluteSiteUrl } from "@/lib/site-url";
import type { DiscoveryItem } from "@/types/discovery";

export function createBookDiscoveryItem(book: Book, locale: Locale): DiscoveryItem {
  const c = booksCopy[locale];
  return {
    id: `book-${book.slug}`, group: "Insights", title: book.title,
    description: bookSummary(book.slug, locale) ?? c.plannedNote,
    category: `${c.nav} / ${book.category === "human" ? c.human : c.stories}`,
    tags: [c.nav, c.statuses[book.status], book.author],
    keywords: ["Books", "Bücher", "HUMAN", book.author, bookAuthor.brand, ...(book.slug === "human-enter-button" ? ["AI", "KI"] : []), ...(book.status === "published" ? [book.subtitle, book.publication.isbn] : [])],
    status: book.status === "published" ? "Published" : book.status === "planned" ? "Planned" : book.status === "coming-soon" ? "Coming Soon" : "In Development",
    href: `/books/${book.slug}`,
  };
}

export function createBookStructuredData(book: Book, locale: Locale, siteUrl: URL) {
  if (book.status !== "published") return null;
  return {
    "@context": "https://schema.org", "@type": "Book",
    "@id": absoluteSiteUrl(`/books/${book.slug}#book`, siteUrl),
    url: absoluteSiteUrl(localizeHref(`/books/${book.slug}`, locale), siteUrl),
    name: book.title, alternateName: `${book.title}: ${book.subtitle}`,
    author: { "@type": "Person", "@id": absoluteSiteUrl(bookAuthor.entityPath, siteUrl), name: book.author },
    image: absoluteSiteUrl(book.cover.src, siteUrl),
    isbn: book.publication.isbn, datePublished: book.publication.date,
    numberOfPages: book.publication.pages, inLanguage: book.publication.language,
    bookFormat: "https://schema.org/Paperback", publisher: { "@type": "Organization", name: book.publication.publisher },
    sameAs: book.publication.url,
  };
}
