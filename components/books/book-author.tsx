import Link from "next/link";
import { amazonAuthorUrl, bookAuthor } from "@/data/books";
import { bookAuthorCopy } from "@/data/i18n/book-author";
import { booksCopy } from "@/data/i18n/books";
import type { Locale } from "@/lib/i18n/config";
import { localizeHref } from "@/lib/i18n/routing";

export function BookAuthor({ locale, externalProfile = true }: { locale: Locale; externalProfile?: boolean }) {
  const c = bookAuthorCopy[locale];
  return <section id="book-author" className="books-writing scroll-mt-24" aria-labelledby="book-author-title" data-book-author>
    <p className="premium-eyebrow">{c.eyebrow}</p><h2 id="book-author-title">{bookAuthor.name}</h2>
    {c.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    <nav className="flex flex-wrap gap-x-7 gap-y-2" aria-label={bookAuthor.name}>
      <Link className="book-detail-link" href={localizeHref("/about", locale)}>{c.about}<span aria-hidden="true"> ↗</span></Link>
      <Link className="book-detail-link" href={localizeHref("/writing", locale)}>{c.writing}<span aria-hidden="true"> ↗</span></Link>
      <Link className="book-detail-link" href={localizeHref("/projects/goatrecrutainer", locale)}>{c.project}<span aria-hidden="true"> ↗</span></Link>
      {externalProfile && <a className="book-detail-link" href={amazonAuthorUrl} target="_blank" rel="noopener noreferrer">{booksCopy[locale].amazon}<span aria-hidden="true"> ↗</span><span className="sr-only"> ({booksCopy[locale].external})</span></a>}
    </nav>
  </section>;
}
