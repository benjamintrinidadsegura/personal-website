import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import * as jsx from "react/jsx-runtime";
import { Suspense } from "react";
import { loadSource } from "./helpers/load-source";
import { PremiumGlyph } from "../components/ui/premium-glyph";
import { books, publishedBooks, getBook } from "../data/books";
import { booksCopy } from "../data/i18n/books";
import { communityConnectCopy, communityConnectActiveBody } from "../data/i18n/community-connect";
import { getDiscordInvite, officialDiscordInvite, type VerifiedDiscordInvite } from "../data/community-connect";
import { siteConfig } from "../data/site";
import { locales } from "../lib/i18n/config";
import { createBookStructuredData } from "../lib/books";
import * as bookMetadata from "../lib/books-metadata";
import { missingBookResponse } from "../lib/books-routing";
import { BookDetail, BooksExperience } from "../components/books/books-experience";
import { CommunityConnect } from "../components/community/community-connect";
import { discoveryIndex } from "../data/discovery-index";
import { getDiscoveryUiCopy, localizeDiscoveryItems } from "../data/i18n/discovery";
import { discoverItems } from "../lib/discovery";
import { publicUniverse, universeMatches, universeItem } from "../lib/discovery-universe/content";
import { localizeHref } from "../lib/i18n/routing";
import { createSitemap } from "../app/sitemap";
import { createLocalizedMetadata } from "../lib/i18n/metadata";

test("only three confirmed publications have ISBNs, original covers, samples and publisher links", () => {
  assert.equal(books.length, 6);
  assert.equal(publishedBooks.length, 3);
  assert.equal(new Set(books.map(b => b.slug)).size, 6);
  for (const book of books) {
    if (book.status !== "published") {
      assert.equal(book.status, "planned");
      for (const key of ["cover", "sample", "publication", "price", "subtitle"]) assert.equal(key in book, false);
      continue;
    }
    assert.match(book.publication.url, /^https:\/\/buchshop\.bod\.de\//);
    assert.ok(book.publication.url.endsWith(book.publication.isbn));
    assert.match(book.publication.isbn, /^978\d{10}$/);
    assert.equal(book.publication.language, "de");
    assert.match(book.cover.source, /^https:\/\/images\.bod\.com\//);
    const bytes = readFileSync(`public${book.cover.src}`);
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
    assert.match(book.sample.url, /^https:\/\/www\.bod\.de\/booksample\?id=\d+&referrer=shop$/);
  }
  assert.equal(getBook("private-manuscript"), undefined);
  assert.equal(getBook("../human-context"), undefined);
});

test("the route admits exactly the six public catalog slugs and rejects unknown titles", async () => {
  const page = loadSource<typeof import("../app/books/[slug]/page")>("app/books/[slug]/page.tsx", {
    "react/jsx-runtime": jsx,
    "react": { Suspense },
    "next/navigation": { notFound: () => { throw new Error("NOT_FOUND"); } },
    "@/components/books/books-experience": { BookDetail: () => null },
    "@/components/books/book-writing-connections": { BookWritingConnections: () => null },
    "@/data/books": { books, getBook },
    "@/lib/books-metadata": bookMetadata,
    "@/lib/i18n/server": { getLocale: async () => "de" },
    "@/lib/i18n/metadata": { createLocalizedMetadata },
    "@/lib/site-url": { requireSiteUrl: () => new URL("https://btshq.online") },
  });
  assert.equal(page.dynamicParams, false);
  assert.deepEqual(page.generateStaticParams(), books.map(({ slug }) => ({ slug })));
  await assert.rejects(page.default({ params: Promise.resolve({ slug: "private-manuscript" }) }), /NOT_FOUND/);
  await assert.rejects(page.generateMetadata({ params: Promise.resolve({ slug: "private-manuscript" }) }), /NOT_FOUND/);
});

for (const locale of locales) {
  test(`${locale}: unknown book response is an uncached real 404 with a localized catalog return`, async () => {
    const response = missingBookResponse("/books/not-registered", locale);
    assert.ok(response);
    assert.equal(response.status, 404);
    assert.equal(response.headers.get("Content-Language"), locale);
    assert.equal(response.headers.get("X-Robots-Tag"), "noindex, nofollow");
    assert.match(response.headers.get("Cache-Control")!, /no-store/);
    const html = await response.text();
    assert.ok(html.includes(`href="${localizeHref("/books", locale)}"`));
    assert.ok(!html.includes("not-registered"));
    for (const path of ["/books", ...books.map(b => `/books/${b.slug}`), "/writing/not-registered", "/account/login", "/admin", "/life-alignment/invite/private"]) assert.equal(missingBookResponse(path, locale), null);
  });
  test(`${locale}: catalog separates categories and planned work, preserving actual titles`, () => {
    const c = booksCopy[locale];
    const html = renderToStaticMarkup(<BooksExperience locale={locale} />);
    assert.ok(html.includes(c.human));
    assert.ok(html.includes(c.stories.replaceAll("&", "&amp;")));
    assert.ok(html.includes(c.editionNote));
    assert.equal((html.match(/<h1/g) ?? []).length, 1);
    for (const book of books) {
      assert.ok(html.includes(book.title));
      assert.ok(html.includes(`href="${localizeHref(`/books/${book.slug}`, locale)}"`));
    }
    assert.ok(html.includes(localizeHref("/writing", locale)));
    assert.ok(!html.includes("discord.gg"));
  });

  test(`${locale}: all six detail pages expose only their approved metadata`, () => {
    const c = booksCopy[locale];
    for (const book of books) {
      const html = renderToStaticMarkup(<BookDetail book={book} locale={locale} />);
      assert.ok(html.includes(c.statuses[book.status]));
      assert.ok(html.includes(book.author));
      assert.equal((html.match(/<h1/g) ?? []).length, 1);
      assert.ok(html.includes(localizeHref("/books", locale)));
      if (book.status === "published") {
        assert.ok(html.includes(book.publication.url));
        assert.ok(html.includes(book.publication.isbn));
        assert.ok(html.includes(book.sample.url.replaceAll("&", "&amp;")));
        assert.ok(html.includes(c.german));
        assert.ok(html.includes('lang="de"'));
      } else {
        assert.ok(html.includes(c.coverPending));
        assert.ok(html.includes(c.plannedNote));
        assert.ok(!html.includes("buchshop.bod.de"));
        assert.ok(!html.includes("booksample"));
        assert.ok(!html.includes("ISBN-13"));
        assert.ok(!html.includes('class="book-cover-image"'));
      }
    }
  });

  test(`${locale}: real search and expanded universe find books with honest publication labels`, () => {
    const items = localizeDiscoveryItems(discoveryIndex, locale);
    const catalog = publicUniverse(items, locale);
    for (const book of books) {
      const result = universeMatches(catalog, discoverItems(items, book.title), book.title).find(m => m.item.id === `book-${book.slug}`);
      assert.ok(result, book.title);
      assert.equal(result.item.href, localizeHref(`/books/${book.slug}`, locale));
      assert.equal(result.item.status, book.status === "published" ? "Published" : "Planned");
      assert.equal(getDiscoveryUiCopy(locale).statuses[result.item.status], booksCopy[locale].statuses[book.status]);
    }
    assert.ok(discoverItems(items, booksCopy[locale].nav).some(m => m.item.id === "page-books"));
    assert.ok(discoverItems(items, "Discord").some(m => m.item.id === "page-community"));
    const fake = { ...items.find(i => i.id === "book-human-context")!, id: "book-private-manuscript", href: "/books/private-manuscript" };
    assert.equal(universeItem(fake, locale), null);
  });

  test(`${locale}: pending Discord renders direct contact and no join control or embedded service`, () => {
    const c = communityConnectCopy[locale];
    const html = renderToStaticMarkup(<CommunityConnect locale={locale} />);
    assert.ok(html.includes(`mailto:${siteConfig.email}`));
    assert.ok(html.includes(c.contact));
    assert.ok(html.includes(c.pending));
    assert.ok(html.includes(c.privacy));
    assert.ok(!html.includes(c.join));
    assert.ok(!html.includes("data-discord-join"));
    assert.ok(!/<iframe|<script|disabled=/u.test(html));
  });

  test(`${locale}: a future verified invite exposes two distinct actions and accurate active copy`, () => {
    // Isolated renderer fixture, never changes the real null invitation record.
    const url = "https://discord.gg/test-only";
    const { CommunityConnect: ActiveConnect } = loadSource<typeof import("../components/community/community-connect")>("components/community/community-connect.tsx", {
      "react/jsx-runtime": jsx,
      "@/components/ui/premium-glyph": { PremiumGlyph },
      "@/data/community-connect": { getDiscordInvite: () => url },
      "@/data/i18n/community-connect": { communityConnectCopy, communityConnectActiveBody },
      "@/data/site": { siteConfig },
    });
    const html = renderToStaticMarkup(<ActiveConnect locale={locale} />);
    assert.ok(html.includes(`href="${url}"`));
    assert.ok(html.includes(`href="mailto:${siteConfig.email}"`));
    assert.ok(html.includes(communityConnectCopy[locale].join));
    assert.ok(html.includes(communityConnectActiveBody[locale]));
    assert.ok(!html.includes(communityConnectCopy[locale].pending));
  });

  test(`${locale}: Book schema describes the German edition and never invents offers or reviews`, () => {
    for (const book of books) {
      const schema = createBookStructuredData(book, locale, new URL("https://btshq.online"));
      if (book.status !== "published") { assert.equal(schema, null); continue; }
      assert.ok(schema);
      assert.equal(schema.inLanguage, "de");
      assert.equal(schema.isbn, book.publication.isbn);
      assert.equal(schema.author.name, book.author);
      assert.equal(schema.url, `https://btshq.online${localizeHref(`/books/${book.slug}`, locale)}`);
      for (const key of ["offers", "review", "aggregateRating"]) assert.equal(key in schema, false);
    }
  });
}

test("Discord activation requires explicit approval, server verification and an exact official invite host", () => {
  assert.equal(officialDiscordInvite, null);
  assert.equal(getDiscordInvite(), null);
  // Synthetic URL validation fixtures; these are never used as website invites.
  const verified: VerifiedDiscordInvite = { url: "https://discord.gg/test-only", serverName: "BTSHQ", verifiedOn: "2026-12-27", founderApproved: true };
  assert.equal(getDiscordInvite(verified), verified.url);
  for (const url of ["javascript:alert(1)", "http://discord.gg/test-only", "https://discord.gg.evil.example/test-only", "https://discord.com.evil.example/invite/test-only", "https://discord.gg@evil.example/test-only", "https://discord.gg/test-only?track=1", "https://discord.gg/test-only#x", "https://discord.gg/", "https://discord.com/oauth2/authorize"]) assert.equal(getDiscordInvite({ ...verified, url }), null);
  assert.equal(getDiscordInvite({ ...verified, founderApproved: false } as unknown as VerifiedDiscordInvite), null);
  assert.equal(getDiscordInvite({ ...verified, verifiedOn: "" }), null);
  assert.equal(getDiscordInvite({ ...verified, serverName: "Other" } as unknown as VerifiedDiscordInvite), null);
});

test("Books and all six details have seven-locale sitemap URLs, canonicals and reciprocal alternates", () => {
  const previous = { SITE_URL: process.env.SITE_URL, NODE_ENV: process.env.NODE_ENV, VERCEL_ENV: process.env.VERCEL_ENV };
  try {
    process.env.SITE_URL = "https://btshq.online";
    Object.defineProperty(process.env, "NODE_ENV", { value: "production", configurable: true, enumerable: true, writable: true });
    delete process.env.VERCEL_ENV;
    const sitemap = createSitemap([]);
    for (const pathname of ["/books", ...books.map(b => `/books/${b.slug}`)]) {
      for (const locale of locales) {
        const canonical = localizeHref(pathname, locale);
        const entry = sitemap.find(e => e.url === `https://btshq.online${canonical}`);
        assert.ok(entry, canonical);
        assert.equal(Object.keys(entry.alternates!.languages!).length, 8);
        assert.equal(entry.alternates!.languages![locale], entry.url);
        assert.equal(entry.alternates!.languages!["x-default"], `https://btshq.online${pathname}`);
        const metadata = createLocalizedMetadata({ locale, pathname, title: booksCopy[locale].nav, description: booksCopy[locale].description });
        assert.equal(metadata.alternates!.canonical, canonical);
        assert.equal(metadata.alternates!.languages![locale], canonical);
      }
    }
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
