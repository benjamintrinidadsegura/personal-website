import type { Metadata } from "next";
import { BooksExperience } from "@/components/books/books-experience";
import { booksCopy } from "@/data/i18n/books";
import { getLocale } from "@/lib/i18n/server";
import { createLocalizedMetadata } from "@/lib/i18n/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const c = booksCopy[locale];
  return createLocalizedMetadata({ locale, pathname: "/books", title: `${c.nav} | Benjamin Trinidad Segura | BTSHQ`, description: c.description });
}

export default async function BooksPage() {
  return <BooksExperience locale={await getLocale()} />;
}
