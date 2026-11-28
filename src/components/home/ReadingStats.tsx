import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  homeReadings,
  readings,
  readingTypeColors,
  readingTypeLabels,
  type ReadingType,
} from "@/content/readings";
import { trackAttrs } from "@/lib/analytics";

/** The reading list as a stacked bar by kind, plus a short list. */
export default function ReadingStats() {
  const types = Object.keys(readingTypeLabels) as ReadingType[];
  const counts = types
    .map((type) => ({
      type,
      count: readings.filter((reading) => reading.type === type).length,
    }))
    .filter((entry) => entry.count > 0);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] font-bold uppercase tracking-wide text-muted">
          By type
        </span>
        <Link
          href="/readings"
          className="pill-soft h-7 px-3 text-xs inline-flex items-center gap-1"
        >
          Open
          <ArrowRight className="w-3 h-3" aria-hidden />
        </Link>
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
        {readings.length}
        <span className="ml-1.5 text-sm font-normal text-muted">items</span>
      </p>

      <div className="mt-3 flex h-8 gap-1" aria-hidden>
        {counts.map(({ type, count }) => (
          <span
            key={type}
            className={`${readingTypeColors[type]} rounded-md`}
            style={{ flexGrow: count }}
          />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="By kind">
        {counts.map(({ type, count }) => (
          <li
            key={type}
            className="flex items-center gap-1.5 bg-surface px-2.5 py-1 text-xs"
          >
            <span
              className={`w-2 h-2 ${readingTypeColors[type]}`}
              aria-hidden
            />
            {readingTypeLabels[type]}
            <span className="text-muted tabular-nums">{count}</span>
          </li>
        ))}
      </ul>

      <ul className="mt-4 divide-y divide-border border-t border-border">
        {homeReadings.slice(0, 3).map((reading) => (
          <li key={reading.id}>
            <a
              href={reading.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block py-2 group/item"
              {...trackAttrs("reading-visit", { id: reading.id })}
            >
              <span className="block text-sm font-medium truncate group-hover/item:text-link transition-colors">
                {reading.title}
              </span>
              <span className="block text-xs text-muted truncate">
                {reading.author} · {reading.date}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
