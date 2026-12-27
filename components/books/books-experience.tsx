import Link from "next/link";
import { BookCover } from "@/components/books/book-cover";
import { BookAuthor } from "@/components/books/book-author";
import { BookEditorialContent } from "@/components/books/book-editorial";
import { BookPurchaseActions } from "@/components/books/book-purchase-actions";
import type { ReactNode } from "react";
import { CommunityConnect } from "@/components/community/community-connect";
import { PremiumGlyph } from "@/components/ui/premium-glyph";
import { books, publishedBooks, amazonAuthorUrl, type Book } from "@/data/books";
import { booksCopy, bookSummary } from "@/data/i18n/books";
import type { Locale } from "@/lib/i18n/config";
import { localizeHref } from "@/lib/i18n/routing";

export function BooksExperience({ locale }: { locale: Locale }) {
  const c = booksCopy[locale];
  const href = (path: string) => localizeHref(path, locale);
  return <article className="books-experience">
    <header className="books-hero books-wrap">
      <div><p className="premium-eyebrow">BTSHQ / {c.nav}</p><h1>{c.title[0]}<br /><span>{c.title[1]}</span></h1><p className="books-intro">{c.intro}</p>
        <nav className="books-chapter-links" aria-label={c.nav}><a className="premium-button" href="#human">{c.human}<PremiumGlyph kind="arrow" /></a><a href="#stories">{c.stories}<span aria-hidden="true"> ↗</span></a></nav>
      </div>
      <div className="books-hero-shelf" aria-label={c.published}>{publishedBooks.map((book) => <Link key={book.slug} href={href(`/books/${book.slug}`)} className={`books-hero-book books-hero-${book.slug}`}><BookCover book={book} priority /></Link>)}</div>
      <p className="books-edition-note">{c.editionNote}</p>
    </header>
    <section id="human" className="books-paper books-chapter">
      <div className="books-wrap"><div className="books-chapter-heading"><div><p className="premium-eyebrow">01 / HUMAN</p><h2>{c.human}</h2></div><p>{c.humanIntro}</p></div>
        <div className="books-grid">{publishedBooks.filter((book) => book.category === "human").map((book) => <BookCard key={book.slug} book={book} locale={locale} />)}</div>
        <div className="books-planned"><div><h3>{c.planned}</h3><p>{c.plannedIntro}</p></div><ul>{books.filter((book) => book.status !== "published" && book.category === "human").map((book) => <li key={book.slug}><Link href={href(`/books/${book.slug}`)}><span className="book-status">{c.statuses[book.status]}</span><strong>{book.title}</strong><span aria-hidden="true">↗</span></Link></li>)}</ul></div>
      </div>
    </section>
    <section id="stories" className="books-chapter books-stories"><div className="books-wrap"><div className="books-chapter-heading"><div><p className="premium-eyebrow">02 / {c.stories}</p><h2>{c.stories}</h2></div><p>{c.storiesIntro}</p></div>
      {publishedBooks.filter((book) => book.category === "stories").map((book) => <BookCard key={book.slug} book={book} locale={locale} />)}
    </div></section>
    <div className="books-wrap books-afterword"><BookAuthor locale={locale} /><WritingConnection locale={locale} /><CommunityConnect locale={locale} /></div>
  </article>;
}

export function BookCard({ book, locale }: { book: Book; locale: Locale }) {
  const c = booksCopy[locale];
  return <article className="book-card">
    {book.status === "published" && <Link href={localizeHref(`/books/${book.slug}`, locale)} className="book-card-cover" tabIndex={-1} aria-hidden="true"><BookCover book={book} /></Link>}
    <div className="book-card-copy"><span className={`book-status book-status-${book.status}`}>{c.statuses[book.status]}</span><h3 lang="de">{book.title}</h3><p className="book-author">{book.author}</p><p>{bookSummary(book.slug, locale) ?? c.plannedNote}</p>
      <Link className="book-detail-link" href={localizeHref(`/books/${book.slug}`, locale)} aria-label={`${c.details}: ${book.title}`}>{c.details}<PremiumGlyph kind="arrow" /></Link>
      <BookPurchaseActions book={book} locale={locale} />
    </div>
  </article>;
}

export function WritingConnection({ locale }: { locale: Locale }) {
  const c = booksCopy[locale];
  return <section className="books-writing"><p className="premium-eyebrow">BTSHQ / Writing</p><h2>{c.writingTitle}</h2><p>{c.writingBody}</p><Link className="premium-button premium-button-outline" href={localizeHref("/writing", locale)}>{c.writingAction}<PremiumGlyph kind="arrow" /></Link></section>;
}

export function BookDetail({ book, locale, relatedWriting }: { book: Book; locale: Locale; relatedWriting?: ReactNode }) {
  const c = booksCopy[locale];
  const href = (path: string) => localizeHref(path, locale);
  const category = book.category === "human" ? c.human : c.stories;
  return <article className="book-detail books-experience">
    <div className="books-wrap"><nav className="books-breadcrumb" aria-label={c.back}><Link href={href("/books")}>← {c.back}</Link><span aria-hidden="true">/</span><span>{book.title}</span></nav>
      <header className={`book-detail-hero${book.status !== "published" ? " book-detail-planned" : ""}`}>
        {book.status === "published" && <div className="book-detail-cover"><BookCover book={book} priority /></div>}
        <div className="book-detail-intro"><p className="premium-eyebrow">{category}</p><span className={`book-status book-status-${book.status}`}>{c.statuses[book.status]}</span><h1 lang="de">{book.title}</h1>
          {book.status === "published" && <p className="book-subtitle" lang="de">{book.subtitle}</p>}<p className="book-detail-author">{book.author}</p>
          <h2 className="book-synopsis-heading">{c.synopsis}</h2><p className="books-intro">{bookSummary(book.slug, locale) ?? c.plannedNote}</p>
          {book.status === "published" ? <><BookPurchaseActions book={book} locale={locale} sample /><p className="books-edition-note mt-3">{c.editionNote}</p></> : <p className="book-cover-pending">{c.coverPending}</p>}
        </div>
      </header>
    </div>
    <section className="books-paper book-facts"><div className="books-wrap"><h2>{book.status === "published" ? c.source : c.statuses[book.status]}</h2>
      <dl><div><dt>{c.author}</dt><dd>{book.author}</dd></div><div><dt>{c.category}</dt><dd>{category}</dd></div><div><dt>{c.status}</dt><dd>{c.statuses[book.status]}</dd></div>
        {book.status === "published" && <><div><dt>{c.language}</dt><dd>{c.german}</dd></div><div><dt>{c.edition}</dt><dd>{c.paperback}</dd></div><div><dt>{c.pages}</dt><dd>{new Intl.NumberFormat(locale).format(book.publication.pages)}</dd></div><div><dt>ISBN-13</dt><dd>{book.publication.isbn}</dd></div><div><dt>{c.publicationDate}</dt><dd><time dateTime={book.publication.date}>{new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${book.publication.date}T12:00:00Z`))}</time></dd></div><div><dt>{c.publisher}</dt><dd>{book.publication.publisher}</dd></div></>}
      </dl>
      {book.status === "published" && <div className="book-source-links"><a href={book.publication.url} target="_blank" rel="noopener noreferrer">{c.source} · BoD ↗</a><a href={amazonAuthorUrl} target="_blank" rel="noopener noreferrer">{c.amazon} ↗</a></div>}
    </div></section>
    <div className="books-wrap books-afterword"><BookEditorialContent book={book} locale={locale} /><BookAuthor locale={locale} externalProfile={book.status === "published"} /><section className="books-related"><p className="premium-eyebrow">{c.related}</p><div>{publishedBooks.filter((other) => other.slug !== book.slug).map((other) => <Link href={href(`/books/${other.slug}`)} key={other.slug}><strong>{other.title}</strong><span aria-hidden="true">↗</span></Link>)}</div></section>{relatedWriting}<WritingConnection locale={locale} /><CommunityConnect locale={locale} /></div>
  </article>;
}

/** Small discovery slot in each existing home mode; no additional data fetch. */
export function BooksDiscovery({ locale }: { locale: Locale }) {
  const c = booksCopy[locale];
  return <section className="books-discovery" aria-label={c.nav}><div><p className="premium-eyebrow">BTSHQ / {c.nav}</p><h2>{c.homeTitle}</h2><p>{c.homeBody}</p><Link className="premium-button premium-button-outline" href={localizeHref("/books", locale)}>{c.browse}<PremiumGlyph kind="arrow" /></Link></div><div className="books-discovery-shelf">{publishedBooks.map((book) => <Link href={localizeHref(`/books/${book.slug}`, locale)} key={book.slug}><BookCover book={book} /></Link>)}</div></section>;
}
