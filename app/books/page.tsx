import type { Metadata } from "next";
import { BooksExperience } from "@/components/books/books-experience";
import { getLocale } from "@/lib/i18n/server";
import { createBooksMetadata, createAuthorStructuredData } from "@/lib/books-metadata";
import { requireSiteUrl } from "@/lib/site-url";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return createBooksMetadata(locale, requireSiteUrl());
}

export default async function BooksPage() {
  const locale = await getLocale();
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(createAuthorStructuredData(locale, requireSiteUrl())).replace(/</gu, "\\u003c") }} /><BooksExperience locale={locale} /></>;
}
