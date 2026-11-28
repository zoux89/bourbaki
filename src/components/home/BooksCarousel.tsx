"use client";

import { useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { Book } from "@/content/books";
import { trackAttrs } from "@/lib/analytics";

const arrowClass =
  "press w-8 h-8 bg-card border-2 border-border flex items-center justify-center hover:bg-primary hover:text-white transition-colors";

/** "Currently reading": one book at a time, with previous/next controls. */
export default function BooksCarousel({ books }: { books: Book[] }) {
  const [index, setIndex] = useState(0);
  const book = books[index];
  if (!book) return null;

  const step = (delta: number) =>
    setIndex((current) => (current + delta + books.length) % books.length);

  return (
    <div
      aria-roledescription="carousel"
      aria-label="Currently reading"
      className="w-full h-full flex flex-col"
    >
      <div
        key={index}
        className="flex-1 flex animate-fade-in"
        aria-live="polite"
      >
        <a
          href={book.url}
          target="_blank"
          rel="noopener noreferrer"
          className="press group/book flex flex-1 min-h-44 flex-col justify-between gap-6 bg-primary text-white border-2 border-border shadow-nb p-4"
          {...trackAttrs("book-visit", { title: book.title })}
        >
          <span className="flex items-start justify-between gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wide text-white/80">
              Reading now · {index + 1}/{books.length}
            </span>
            <ArrowUpRight
              className="w-4 h-4 shrink-0 transition-transform group-hover/book:translate-x-0.5 group-hover/book:-translate-y-0.5"
              aria-hidden
            />
          </span>
          <span>
            <span className="block text-lg font-bold leading-snug">
              {book.title}
            </span>
            <span className="mt-1 block text-sm text-white/85">
              {book.author}
            </span>
          </span>
        </a>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex gap-1.5" aria-hidden>
          {books.map((entry, i) => (
            <span
              key={entry.title}
              className={`h-1.5 transition-all duration-300 ${
                i === index ? "w-5 bg-strong" : "w-1.5 bg-border"
              }`}
            />
          ))}
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous book"
            className={arrowClass}
          >
            <ChevronLeft className="w-4 h-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next book"
            className={arrowClass}
          >
            <ChevronRight className="w-4 h-4" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
