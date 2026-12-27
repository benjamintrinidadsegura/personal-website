import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import * as jsx from "react/jsx-runtime";
import { books, bookAuthor, amazonAuthorUrl, getAmazonDestination } from "../data/books";
import { bookEditorial, getBookEditorial } from "../data/book-editorial";
import { bookAuthorCopy } from "../data/i18n/book-author";
import { BookDetail, BookCard, BooksExperience } from "../components/books/books-experience";
import { BookPurchaseActions } from "../components/books/book-purchase-actions";
import { createBooksMetadata, createAuthorStructuredData, createEditorialBookStructuredData } from "../lib/books-metadata";
import { resolveBookWriting } from "../lib/book-writing";
import { locales } from "../lib/i18n/config";
import { localizeHref } from "../lib/i18n/routing";
import { loadSource } from "./helpers/load-source";
import type { PublicWritingSummary } from "../types/writing";

const origin = new URL("https://btshq.online");
const escaped = (text: string) => renderToStaticMarkup(<span>{text}</span>).slice(6, -7);

for (const locale of locales) {
  test(`${locale}: every book has a visible consistent author identity and internal author paths`, () => {
    const index = renderToStaticMarkup(<BooksExperience locale={locale} />);
    for (const html of [index, ...books.map(book => renderToStaticMarkup(<BookDetail book={book} locale={locale} />))]) {
      assert.match(html, /data-book-author/);
      assert.ok(html.includes(bookAuthor.name));
      assert.ok(html.includes(bookAuthor.brand));
      for (const path of ["/about", "/writing", "/projects/goatrecrutainer"]) assert.ok(html.includes(`href="${localizeHref(path, locale)}"`));
      assert.ok(html.includes(escaped(bookAuthorCopy[locale].paragraphs[0])));
    }
  });

  test(`${locale}: published details have distinct sourced editorial descriptions, themes and reading guidance`, () => {
    const descriptions: string[] = [];
    for (const book of books) {
      const html = renderToStaticMarkup(<BookDetail book={book} locale={locale} />);
      const editorial = getBookEditorial(book.slug, locale);
      if (book.status !== "published") {
        assert.equal(editorial, undefined);
        assert.ok(html.includes(escaped(bookAuthorCopy[locale].missingConcept)));
        assert.match(html, /data-book-editorial="planned"/);
        assert.ok(!html.includes("data-book-purchase-actions"));
        assert.ok(!html.includes(amazonAuthorUrl));
        continue;
      }
      assert.ok(editorial);
      assert.equal(editorial.description.length, 2);
      assert.ok(editorial.description.join(" ").length > 450);
      descriptions.push(editorial.description.join(" "));
      assert.equal(editorial.themes.length, 3);
      assert.equal(editorial.questions.length, 3);
      for (const text of [...editorial.description, ...editorial.themes, ...editorial.questions, editorial.expectations, editorial.readership, editorial.motivation]) assert.ok(html.includes(escaped(text)), book.slug);
      assert.ok(html.includes(escaped(bookAuthorCopy[locale].questionNote)));
      assert.ok(html.includes(book.publication.url));
      if (book.slug === "human-enter-button") assert.ok(editorial.expectations.includes("15") && editorial.expectations.includes("17"));
      if (book.slug === "die-punkte-dazwischen") assert.ok(editorial.expectations.includes("36"));
    }
    assert.equal(new Set(descriptions).size, 3);
  });

  test(`${locale}: Amazon storefront fallback is primary and honestly labeled on published cards and details only`, () => {
    const c = bookAuthorCopy[locale];
    for (const book of books) {
      const actions = renderToStaticMarkup(<BookPurchaseActions book={book} locale={locale} sample />);
      if (book.status !== "published") {
        assert.equal(actions, "");
        assert.equal(getAmazonDestination(book), null);
        continue;
      }
      assert.deepEqual(getAmazonDestination(book), { kind: "author-storefront", url: amazonAuthorUrl });
      for (const html of [actions, renderToStaticMarkup(<BookCard book={book} locale={locale} />)]) {
        assert.ok(html.includes(escaped(c.amazonFallback)));
        assert.ok(html.includes(escaped(c.amazonFallbackNote)));
        assert.ok(html.includes(escaped(c.bodBuy)));
        assert.ok(!html.includes(escaped(c.amazonBuy)));
        assert.ok(html.includes(`href="${amazonAuthorUrl}"`));
        assert.ok(html.indexOf(amazonAuthorUrl) < html.indexOf(book.publication.url));
        assert.ok(!/amazon\.de\/(?:dp|gp\/product)\//u.test(html));
        for (const anchor of html.matchAll(/<a\b[^>]*href="https:[^"]+"[^>]*>/gu)) {
          assert.ok(anchor[0].includes('target="_blank"'));
          assert.ok(anchor[0].includes('rel="noopener noreferrer"'));
        }
      }
      assert.ok(actions.includes(book.sample.url.replaceAll("&", "&amp;")));
    }
  });

  test(`${locale}: unique SEO metadata and Book/Person identity preserve the real German editions`, () => {
    const descriptions = new Set<string>();
    for (const book of books) {
      const metadata = createBooksMetadata(locale, origin, book);
      assert.ok(String(metadata.title).includes(book.title));
      assert.ok(String(metadata.title).includes(bookAuthor.name));
      assert.ok(String(metadata.title).includes(bookAuthor.brand));
      assert.ok(metadata.description?.includes(book.title));
      descriptions.add(metadata.description!);
      assert.deepEqual(metadata.authors, [{ name: bookAuthor.name, url: "https://btshq.online/about" }]);
      assert.equal(metadata.alternates!.canonical, localizeHref(`/books/${book.slug}`, locale));
      assert.equal(Object.keys(metadata.alternates!.languages!).length, 8);
      assert.equal(metadata.robots, undefined, "existing environment-aware root owns indexability");
      const schema = createEditorialBookStructuredData(book, locale, origin);
      const person = createAuthorStructuredData(locale, origin);
      assert.equal(person["@id"], "https://btshq.online/about#benjamin");
      assert.equal(person.name, bookAuthor.name);
      assert.equal(person.alternateName, bookAuthor.brand);
      assert.ok(person.sameAs.includes(amazonAuthorUrl));
      assert.equal(person.brand["@id"], "https://btshq.online/#goatrecrutainer");
      if (book.status !== "published") { assert.equal(schema, null); continue; }
      assert.ok(schema);
      assert.equal(schema.author["@id"], person["@id"]);
      assert.equal(schema.inLanguage, "de");
      assert.equal(schema.sameAs, book.publication.url);
      assert.notEqual(schema.sameAs, amazonAuthorUrl, "an author storefront is not a book identity");
      assert.equal(schema.description, getBookEditorial(book.slug, locale)!.description.join(" "));
      for (const key of ["offers", "review", "aggregateRating"]) assert.equal(key in schema, false);
    }
    assert.equal(descriptions.size, 6);
    const index = createBooksMetadata(locale, origin);
    assert.ok(String(index.title).includes(bookAuthor.name));
    assert.ok(String(index.title).includes(bookAuthor.brand));
    assert.equal(index.alternates!.canonical, localizeHref("/books", locale));
  });
}

test("editorial data is complete in seven locales and only published titles have content claims", () => {
  assert.deepEqual(Object.keys(bookEditorial).sort(), [...locales].sort());
  for (const locale of locales) assert.deepEqual(Object.keys(bookEditorial[locale]).sort(), ["die-punkte-dazwischen", "human-context", "human-enter-button"]);
});

test("Writing references resolve only against actual current public records, preserving source-language fallback", async () => {
  const book = books[0];
  const article: PublicWritingSummary = { id: "controlled-fixture", slug: "ich-bin-mehr-als-mein-lebenslauf", title: "A controlled public essay", deck: "", excerpt: "", contentType: "essay", topics: [], publishedAt: "2026-10-26T12:00:00Z", readingMinutes: 1, language: "de", sourceLanguage: "de", availableLanguages: ["de"], translationStatus: "fallback" };
  assert.deepEqual(resolveBookWriting(book, [article]), [article]);
  assert.deepEqual(resolveBookWriting(book, []), []);
  assert.deepEqual(resolveBookWriting(books.find(b => b.status === "planned")!, [article]), []);
  const { BookWritingConnections } = loadSource<typeof import("../components/books/book-writing-connections")>("components/books/book-writing-connections.tsx", {
    "react/jsx-runtime": jsx,
    "next/link": { __esModule: true, default: ({ children, ...props }: { children: React.ReactNode }) => jsx.jsx("a", { ...props, children }) },
    "@/data/i18n/book-author": { bookAuthorCopy },
    "@/lib/book-writing": { resolveBookWriting },
    "@/lib/i18n/routing": { localizeHref },
    "@/lib/writing/queries": { getPublishedWritingResult: async () => ({ status: "data", data: [article] }) },
  });
  const html = renderToStaticMarkup(await BookWritingConnections({ book, locale: "pl" }));
  assert.ok(html.includes('href="/writing/ich-bin-mehr-als-mein-lebenslauf"'));
  assert.ok(!html.includes('/pl/writing/ich-bin-mehr-als-mein-lebenslauf'));
  assert.ok(html.includes('lang="de"'));
  assert.ok(html.includes(escaped(bookAuthorCopy.pl.relatedWriting)));
});
