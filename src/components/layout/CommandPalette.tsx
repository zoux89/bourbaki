"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Search } from "lucide-react";
import { track } from "@/lib/analytics";
import { toggleTheme } from "./ThemeToggle";

export interface PaletteItem {
  id: string;
  label: string;
  /** Short context shown on the right: "Page", "Post", "Action", ... */
  group: string;
  /** Extra words to match against, e.g. tags. */
  keywords?: string;
  /** Internal path or absolute URL. Omit for actions. */
  href?: string;
  action?: "toggle-theme" | "copy-link";
}

const OPEN_EVENT = "bourbaki:open-palette";

/** Header button that opens the palette; usable from server components. */
export function PaletteButton() {
  return (
    <button
      type="button"
      onClick={() =>
        window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: "button" }))
      }
      aria-label="Search and commands"
      title="Search and commands (Ctrl K)"
      className="pill-soft hidden sm:flex h-9 shrink-0 items-center gap-2 pl-3 pr-2 text-sm"
    >
      <Search className="w-4 h-4" aria-hidden />
      <span className="hidden lg:inline">Search</span>
      <kbd className="hidden lg:inline border border-current px-1 py-px font-mono text-[10px]">
        Ctrl K
      </kbd>
    </button>
  );
}

function matches(item: PaletteItem, query: string) {
  const haystack =
    `${item.label} ${item.group} ${item.keywords ?? ""}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

/**
 * Keyboard-first navigation: Cmd/Ctrl+K opens it from anywhere. Built on the
 * native <dialog>, which provides the focus trap, Escape and the backdrop.
 */
export default function CommandPalette({ items }: { items: PaletteItem[] }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const results = useMemo(
    () => items.filter((item) => matches(item, query)),
    [items, query],
  );
  const active = results[Math.min(activeIndex, results.length - 1)];

  const open = useCallback((via: "keyboard" | "button") => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    setQuery("");
    setActiveIndex(0);
    dialog.showModal();
    inputRef.current?.focus();
    track("palette-open", { via });
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialogRef.current?.open) dialogRef.current.close();
        else open("keyboard");
      }
    };
    const onOpen = () => open("button");
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_EVENT, onOpen);
    };
  }, [open]);

  const select = (item: PaletteItem | undefined) => {
    if (!item) return;
    track("palette-select", { item: item.id });
    dialogRef.current?.close();

    if (item.action === "toggle-theme") toggleTheme();
    else if (item.action === "copy-link")
      void navigator.clipboard?.writeText(window.location.href);
    else if (item.href?.startsWith("/")) router.push(item.href);
    else if (item.href?.startsWith("mailto:")) window.location.href = item.href;
    else if (item.href) window.open(item.href, "_blank", "noopener,noreferrer");
  };

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) =>
        results.length
          ? (Math.min(index, results.length - 1) + 1) % results.length
          : 0,
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) =>
        results.length
          ? (Math.min(index, results.length - 1) - 1 + results.length) %
            results.length
          : 0,
      );
    } else if (event.key === "Enter") {
      event.preventDefault();
      select(active);
    }
  };

  // Keep the highlighted option in view while arrowing through a long list.
  useEffect(() => {
    if (active)
      document
        .getElementById(`${listId}-${active.id}`)
        ?.scrollIntoView({ block: "nearest" });
  }, [active, listId]);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Search and commands"
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="mt-[12vh] w-[calc(100%-2rem)] max-w-xl bg-card text-foreground border-3 border-border shadow-nb-xl p-0 backdrop:bg-black/60"
    >
      <div className="flex items-center gap-3 border-b-3 border-border px-4">
        <Search className="w-5 h-5 text-muted shrink-0" aria-hidden />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={active ? `${listId}-${active.id}` : undefined}
          aria-label="Search pages, posts and commands"
          placeholder="Search pages, posts, commands…"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={onInputKeyDown}
          spellCheck={false}
          autoComplete="off"
          className="flex-1 min-w-0 bg-transparent py-4 text-base outline-none placeholder:text-muted"
        />
        <kbd className="font-mono text-xs text-muted border-2 border-border rounded-md px-1.5 py-0.5">
          Esc
        </kbd>
      </div>

      <ul
        id={listId}
        role="listbox"
        aria-label="Results"
        className="max-h-[50vh] overflow-y-auto p-2"
      >
        {results.length === 0 && (
          <li className="px-3 py-6 text-center text-muted text-sm">
            Nothing matches “{query}”.
          </li>
        )}
        {results.map((item) => {
          const isActive = item === active;
          return (
            <li
              key={item.id}
              id={`${listId}-${item.id}`}
              role="option"
              aria-selected={isActive}
              onClick={() => select(item)}
              onMouseMove={() => setActiveIndex(results.indexOf(item))}
              className={`flex items-center justify-between gap-3 px-3 py-2 cursor-pointer text-sm ${
                isActive ? "bg-primary text-white" : "text-foreground"
              }`}
            >
              <span className="font-medium truncate">{item.label}</span>
              <span className="flex items-center gap-2 shrink-0">
                <span
                  className={`font-mono text-xs ${isActive ? "text-white" : "text-muted"}`}
                >
                  {item.group}
                </span>
                {isActive && (
                  <CornerDownLeft className="w-3.5 h-3.5" aria-hidden />
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </dialog>
  );
}
