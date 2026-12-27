import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookDetail } from "@/components/books/books-experience";
import { books, getBook } from "@/data/books";
import { booksCopy, bookSummary } from "@/data/i18n/books";
import { createBookStructuredData } from "@/lib/books";
import { getLocale } from "@/lib/i18n/server";
import { createLocalizedMetadata } from "@/lib/i18n/metadata";
import { requireSiteUrl } from "@/lib/site-url";

type Props = { params: Promise<{ slug: string }> };

// Only public catalog titles are generated; the proxy returns early HTTP 404s.
export const dynamicParams = false;
export function generateStaticParams() {
  return books.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const book = getBook((await params).slug);
  if (!book) notFound();
  const locale = await getLocale();
  return createLocalizedMetadata({ locale, pathname: `/books/${book.slug}`, title: `${book.title} | ${booksCopy[locale].nav} | BTSHQ`, description: bookSummary(book.slug, locale) ?? booksCopy[locale].plannedNote });
}

export default async function BookPage({ params }: Props) {
  const book = getBook((await params).slug);
  if (!book) notFound();
  const locale = await getLocale();
  const structuredData = createBookStructuredData(book, locale, requireSiteUrl());
  return <>{structuredData && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</gu, "\\u003c") }} />}<BookDetail book={book} locale={locale} /></>;
}
