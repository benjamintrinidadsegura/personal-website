import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BookDetail } from "@/components/books/books-experience";
import { BookWritingConnections } from "@/components/books/book-writing-connections";
import { books, getBook } from "@/data/books";
import { createBooksMetadata, createAuthorStructuredData, createEditorialBookStructuredData } from "@/lib/books-metadata";
import { getLocale } from "@/lib/i18n/server";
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
  return createBooksMetadata(locale, requireSiteUrl(), book);
}

export default async function BookPage({ params }: Props) {
  const book = getBook((await params).slug);
  if (!book) notFound();
  const locale = await getLocale();
  const siteUrl = requireSiteUrl();
  const structuredData = createEditorialBookStructuredData(book, locale, siteUrl);
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(createAuthorStructuredData(locale, siteUrl)).replace(/</gu, "\\u003c") }} />{structuredData && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</gu, "\\u003c") }} />}<BookDetail book={book} locale={locale} relatedWriting={<Suspense fallback={null}><BookWritingConnections book={book} locale={locale} /></Suspense>} /></>;
}
