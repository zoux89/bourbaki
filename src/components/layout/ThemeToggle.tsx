"use client";

import { useSyncExternalStore } from "react";
import { Sun, Moon } from "lucide-react";
import { track } from "@/lib/analytics";

type Theme = "dark" | "light";

// The root layout sets data-theme on <html> before first paint, so the
// attribute is the source of truth; this component only reads and toggles it.
function subscribe(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

function getSnapshot(): Theme {
  return document.documentElement.getAttribute("data-theme") === "light"
    ? "light"
    : "dark";
}

function getServerSnapshot(): Theme {
  return "dark";
}

/** Flip the theme and remember the choice. Shared with the command palette and terminal. */
export function setTheme(next: Theme) {
  document.documentElement.setAttribute("data-theme", next);
  try {
    localStorage.setItem("theme", next);
  } catch {
    // Private browsing: the choice simply does not persist.
  }
  track("theme-toggle", { theme: next });
}

export function toggleTheme(): Theme {
  const next: Theme = getSnapshot() === "dark" ? "light" : "dark";
  setTheme(next);
  return next;
}

export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isDark = theme === "dark";
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      suppressHydrationWarning
      className="press w-9 h-9 shrink-0 border-2 border-border bg-card shadow-nb-sm flex items-center justify-center hover:bg-primary hover:text-white text-foreground"
      title={label}
      aria-label={label}
    >
      {isDark ? (
        <Sun className="w-4 h-4" aria-hidden />
      ) : (
        <Moon className="w-4 h-4" aria-hidden />
      )}
    </button>
  );
}
