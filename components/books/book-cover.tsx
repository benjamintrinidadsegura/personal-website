import Image from "next/image";
import type { PublishedBook } from "@/data/books";

/** The actual published cover, unchanged. Shadows belong to the presentation. */
export function BookCover({ book, priority = false }: { book: PublishedBook; priority?: boolean }) {
  return <Image src={book.cover.src} alt={book.title} width={book.cover.width} height={book.cover.height}
    sizes="(max-width: 600px) 65vw, 352px" priority={priority} className="book-cover-image" />;
}
