import type { Metadata } from "next";
import { bookAuthor, amazonAuthorUrl, type Book } from "@/data/books";
import { getBookEditorial } from "@/data/book-editorial";
import { bookAuthorCopy } from "@/data/i18n/book-author";
import { booksCopy, bookSummary } from "@/data/i18n/books";
import { siteConfig } from "@/data/site";
import { createBookStructuredData } from "@/lib/books";
import { createLocalizedMetadata } from "@/lib/i18n/metadata";
import type { Locale } from "@/lib/i18n/config";
import { absoluteSiteUrl } from "@/lib/site-url";

export function createAuthorStructuredData(locale: Locale, siteUrl: URL) {
  return {
    "@context": "https://schema.org", "@type": "Person",
    "@id": absoluteSiteUrl(bookAuthor.entityPath, siteUrl),
    name: bookAuthor.name, alternateName: bookAuthor.brand,
    url: absoluteSiteUrl(bookAuthor.profilePath, siteUrl),
    description: bookAuthorCopy[locale].authorDescription,
    sameAs: [amazonAuthorUrl, ...siteConfig.socialLinks.filter(link => link.context === bookAuthor.name).map(link => link.url)],
    brand: { "@type": "Brand", "@id": absoluteSiteUrl(bookAuthor.brandEntityPath, siteUrl), name: bookAuthor.brand },
  };
}

export function createBooksMetadata(locale: Locale, siteUrl: URL, book?: Book): Metadata {
  const c = booksCopy[locale];
  const title = `${book?.title ?? c.nav} – ${bookAuthor.name} | ${bookAuthor.brand}`;
  const description = book
    ? `${book.title} – ${bookAuthor.name} (${bookAuthor.brand}). ${bookSummary(book.slug, locale) ?? c.statuses[book.status] + '. ' + bookAuthorCopy[locale].missingConcept}`
    : `${bookAuthorCopy[locale].authorDescription} ${c.human} · ${c.stories}.`;
  const metadata = createLocalizedMetadata({ locale, pathname: book ? `/books/${book.slug}` : "/books", title, description });
  const editorial = book?.status === "published" ? getBookEditorial(book.slug, locale) : undefined;
  const image = book?.status === "published"
    ? { url: absoluteSiteUrl(book.cover.src, siteUrl), width: book.cover.width, height: book.cover.height, alt: `${book.title} – ${bookAuthor.name}` }
    : undefined;
  return {
    ...metadata,
    authors: [{ name: bookAuthor.name, url: absoluteSiteUrl(bookAuthor.profilePath, siteUrl) }],
    creator: bookAuthor.brand,
    keywords: [bookAuthor.name, bookAuthor.brand, c.nav, ...(book ? [book.title] : ["HUMAN CONTEXT", "HUMAN ENTER BUTTON", "Die Punkte dazwischen"]), ...(editorial?.themes ?? [])],
    ...(image ? {
      openGraph: { ...metadata.openGraph, images: [image] },
      twitter: { ...metadata.twitter, images: [image] },
    } : {}),
  };
}

export function createEditorialBookStructuredData(book: Book, locale: Locale, siteUrl: URL) {
  const schema = createBookStructuredData(book, locale, siteUrl);
  if (!schema) return null;
  const editorial = getBookEditorial(book.slug, locale);
  return { ...schema, ...(editorial ? { description: editorial.description.join(" ") } : {}) };
}
