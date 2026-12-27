import { getBookEditorial } from "@/data/book-editorial";
import type { Book } from "@/data/books";
import { bookAuthorCopy } from "@/data/i18n/book-author";
import type { Locale } from "@/lib/i18n/config";

export function BookEditorialContent({ book, locale }: { book: Book; locale: Locale }) {
  const c = bookAuthorCopy[locale];
  const editorial = book.status === "published" ? getBookEditorial(book.slug, locale) : undefined;
  if (!editorial || book.status !== "published") return <section className="books-writing" data-book-editorial="planned">
    <p className="premium-eyebrow">{c.confirmed}</p><h2>{book.title}</h2><p>{book.title} {c.plannedConcept}</p><p>{c.missingConcept}</p><p>{c.missingEditorial}</p>
  </section>;
  return <section className="books-writing" aria-labelledby="book-editorial-title" data-book-editorial="published">
    <p className="premium-eyebrow">{book.title}</p><h2 id="book-editorial-title">{c.inside}</h2>
    {editorial.description.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    <div className="mt-8 grid gap-8 md:grid-cols-2">
      <div><h3 className="text-xl font-bold">{c.themes}</h3><ul className="mt-4 list-disc space-y-3 pl-5 text-[#ccdedf]">{editorial.themes.map(theme => <li key={theme}>{theme}</li>)}</ul></div>
      <div><h3 className="text-xl font-bold">{c.questions}</h3><ol className="mt-4 list-decimal space-y-3 pl-5 leading-7 text-[#ccdedf]">{editorial.questions.map(question => <li key={question}>{question}</li>)}</ol><p className="books-edition-note mt-4">{c.questionNote}</p></div>
    </div>
    <div className="mt-8 grid gap-8 md:grid-cols-2">
      <div><h3 className="text-xl font-bold">{c.expectations}</h3><p className="mt-3 leading-8 text-[#ccdedf]">{editorial.expectations}</p></div>
      <div><h3 className="text-xl font-bold">{c.readership}</h3><p className="mt-3 leading-8 text-[#ccdedf]">{editorial.readership}</p></div>
    </div>
    <h3 className="mt-8 text-xl font-bold">{c.motivation}</h3><p>{editorial.motivation}</p>
    <a className="book-detail-link" href={book.publication.url} target="_blank" rel="noopener noreferrer">{c.editorialSource}<span aria-hidden="true"> ↗</span></a>
  </section>;
}
