/** Public catalog only. Sources and asset provenance: docs/books-community-v1.md. */
export type BookCategory = "human" | "stories";
export type BookStatus = "published" | "coming-soon" | "in-development" | "planned";

type BookBase = {
  slug: string;
  title: string;
  author: string;
  category: BookCategory;
};

export type PublishedBook = BookBase & {
  status: "published";
  subtitle: string;
  cover: { src: string; width: number; height: number; source: string };
  publication: {
    url: string;
    isbn: string;
    date: string;
    pages: number;
    language: "de";
    publisher: string;
    verifiedOn: string;
  };
  sample: { url: string; source: string };
};

export type Book = PublishedBook | (BookBase & { status: Exclude<BookStatus, "published"> });

export const amazonAuthorUrl = "https://www.amazon.de/stores/Benjamin-Trinidad-Segura/author/B0HXB1Q1CJ/allbooks";
export const bookAuthor = {
  name: "Benjamin Trinidad Segura",
  brand: "GOATRECRUTAINER",
  profilePath: "/about",
  entityPath: "/about#benjamin",
  brandEntityPath: "/#goatrecrutainer",
} as const;
const author = bookAuthor.name;
const publisher = "BoD – Books on Demand";

export const books: readonly Book[] = [
  {
    slug: "human-context", title: "HUMAN CONTEXT", author, category: "human", status: "published",
    subtitle: "Haben wir vergessen, den Menschen zu verstehen?",
    cover: { src: "/images/books/human-context.webp", width: 352, height: 500, source: "https://images.bod.com/images/human-context-benjamin-trinidad-segura-9783695749881.jpg/500/500/HUMAN_CONTEXT.webp" },
    publication: { url: "https://buchshop.bod.de/human-context-benjamin-trinidad-segura-9783695749881", isbn: "9783695749881", date: "2026-12-18", pages: 254, language: "de", publisher, verifiedOn: "2026-12-27" },
    sample: { url: "https://www.bod.de/booksample?id=6896411&referrer=shop", source: "BoD" },
  },
  {
    slug: "human-enter-button", title: "HUMAN ENTER BUTTON", author, category: "human", status: "published",
    subtitle: "Wenn Menschen aufhören zu denken und Systeme anfangen zu entscheiden.",
    cover: { src: "/images/books/human-enter-button.webp", width: 314, height: 500, source: "https://images.bod.com/images/human-enter-button-benjamin-trinidad-segura-9783605046376.jpg/500/500/Human_Enter_Button.webp" },
    publication: { url: "https://buchshop.bod.de/human-enter-button-benjamin-trinidad-segura-9783605046376", isbn: "9783605046376", date: "2026-12-18", pages: 416, language: "de", publisher, verifiedOn: "2026-12-27" },
    sample: { url: "https://www.bod.de/booksample?id=6896540&referrer=shop", source: "BoD" },
  },
  { slug: "human-contrast", title: "HUMAN CONTRAST", author, category: "human", status: "planned" },
  { slug: "human-balance", title: "HUMAN BALANCE", author, category: "human", status: "planned" },
  { slug: "human-purpose", title: "HUMAN PURPOSE", author, category: "human", status: "planned" },
  {
    slug: "die-punkte-dazwischen", title: "Die Punkte dazwischen", author, category: "stories", status: "published",
    subtitle: "Manchmal erkennen wir einen Weg erst, wenn wir ihn bereits gegangen sind.",
    cover: { src: "/images/books/die-punkte-dazwischen.webp", width: 314, height: 500, source: "https://images.bod.com/images/die-punkte-dazwischen-benjamin-trinidad-segura-9783696727765.jpg/500/500/Die_Punkte_dazwischen.webp" },
    publication: { url: "https://buchshop.bod.de/die-punkte-dazwischen-benjamin-trinidad-segura-9783696727765", isbn: "9783696727765", date: "2026-12-18", pages: 226, language: "de", publisher, verifiedOn: "2026-12-27" },
    sample: { url: "https://www.bod.de/booksample?id=6896628&referrer=shop", source: "BoD" },
  },
];

export const publishedBooks = books.filter((book): book is PublishedBook => book.status === "published");
export function getBook(slug: string): Book | undefined {
  return books.find((book) => book.slug === slug);
}

/** No individual Amazon product/ASIN could be verified. Explicit Founder-approved fallback. */
export function getAmazonDestination(book: Book): { kind: "author-storefront"; url: string } | null {
  return book.status === "published" ? { kind: "author-storefront", url: amazonAuthorUrl } : null;
}
