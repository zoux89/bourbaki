"use client";

import { useState } from "react";
import {
  BookOpen,
  ExternalLink,
  FileText,
  Newspaper,
  ScrollText,
  type LucideIcon,
} from "lucide-react";
import Modal from "@/components/ui/Modal";
import {
  readingTypeColors,
  readingTypeLabels,
  type Reading,
  type ReadingType,
} from "@/content/readings";
import { track, trackAttrs } from "@/lib/analytics";

const typeIcons: Record<ReadingType, LucideIcon> = {
  paper: ScrollText,
  blog: BookOpen,
  article: Newspaper,
  book: FileText,
};

const TYPES = Object.keys(typeIcons) as ReadingType[];

function TypeTile({ type, size }: { type: ReadingType; size: "sm" | "lg" }) {
  const Icon = typeIcons[type];
  return (
    <span
      className={`${size === "lg" ? "w-12 h-12" : "w-10 h-10"} ${readingTypeColors[type]} border-2 border-border flex items-center justify-center shrink-0`}
    >
      <Icon
        className={`${size === "lg" ? "w-6 h-6" : "w-5 h-5"} text-white`}
        aria-hidden
      />
    </span>
  );
}

/** Reading list with a type filter and a details dialog. */
export default function ReadingsExplorer({
  readings,
}: {
  readings: Reading[];
}) {
  const [selected, setSelected] = useState<Reading | null>(null);
  const [filter, setFilter] = useState<ReadingType | null>(null);

  const visible = filter
    ? readings.filter((reading) => reading.type === filter)
    : readings;

  const open = (reading: Reading) => {
    setSelected(reading);
    track("reading-open", { id: reading.id });
  };

  const filterClass = (active: boolean) =>
    `px-4 py-2 border-2 border-border font-semibold text-sm transition-all flex items-center gap-2 ${
      active
        ? "bg-foreground text-background"
        : "bg-card text-foreground hover:bg-primary hover:text-white"
    }`;

  return (
    <>
      <div
        className="flex flex-wrap gap-2 mb-8"
        role="group"
        aria-label="Filter by type"
      >
        <button
          type="button"
          onClick={() => setFilter(null)}
          aria-pressed={filter === null}
          className={filterClass(filter === null)}
        >
          All ({readings.length})
        </button>
        {TYPES.map((type) => {
          const count = readings.filter(
            (reading) => reading.type === type,
          ).length;
          if (count === 0) return null;
          return (
            <button
              key={type}
              type="button"
              onClick={() => setFilter(type)}
              aria-pressed={filter === type}
              className={filterClass(filter === type)}
            >
              <span
                className={`w-2.5 h-2.5 border-2 border-border ${readingTypeColors[type]}`}
                aria-hidden
              />
              {readingTypeLabels[type]}s ({count})
            </button>
          );
        })}
      </div>

      <ul
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        aria-live="polite"
      >
        {visible.map((reading, index) => (
          <li
            key={reading.id}
            className="lift group relative bg-card border-2 border-border rounded-2xl shadow-nb p-5 flex flex-col h-full animate-slide-in"
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            <div className="flex items-start justify-between mb-3">
              <TypeTile type={reading.type} size="sm" />
              <span className="text-xs text-muted font-mono">
                {reading.date}
              </span>
            </div>

            <h2 className="text-foreground font-bold text-base mb-1 line-clamp-2">
              {/* The button's ::after covers the card, making the card one large target. */}
              <button
                type="button"
                onClick={() => open(reading)}
                aria-haspopup="dialog"
                className="text-left after:absolute after:inset-0 after:content-['']"
              >
                {reading.title}
              </button>
            </h2>
            <p className="text-link text-sm font-medium mb-2">
              {reading.author}
            </p>
            <p className="text-muted text-sm flex-grow mb-3 line-clamp-3">
              {reading.description}
            </p>

            <div className="flex items-center justify-between mt-auto">
              <span className="text-xs text-muted">{reading.source}</span>
              <span className="sr-only">{readingTypeLabels[reading.type]}</span>
              <ExternalLink
                className="w-4 h-4 text-muted transition-colors group-hover:text-link"
                aria-hidden
              />
            </div>
          </li>
        ))}
      </ul>

      <Modal
        open={selected !== null}
        onClose={() => setSelected(null)}
        leading={selected && <TypeTile type={selected.type} size="lg" />}
        title={selected?.title}
        subtitle={
          selected && `${readingTypeLabels[selected.type]} · ${selected.date}`
        }
      >
        {selected && (
          <>
            <p className="text-link font-semibold mb-1">{selected.author}</p>
            <p className="text-sm text-muted mb-4">
              Published in {selected.source}
            </p>
            <p className="text-muted mb-4">{selected.description}</p>

            {selected.tags.length > 0 && (
              <ul className="flex flex-wrap gap-2 mb-6" aria-label="Tags">
                {selected.tags.map((tag) => (
                  <li
                    key={tag}
                    className="px-3 py-1 text-sm font-semibold bg-background text-foreground border-2 border-border rounded-2xl"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            )}

            <div className="pb-1 pr-1">
              <a
                href={selected.url}
                target="_blank"
                rel="noopener noreferrer"
                className="press w-full bg-primary border-2 border-border rounded-2xl py-3 text-white font-bold flex items-center justify-center gap-2 shadow-nb"
                {...trackAttrs("reading-visit", { id: selected.id })}
              >
                <ExternalLink className="w-4 h-4" aria-hidden />
                Read Now
              </a>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
