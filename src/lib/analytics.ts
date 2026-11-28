/**
 * Typed wrapper around the Umami tracker.
 *
 * Everything here is a no-op until the tracker script has loaded, which only
 * happens when NEXT_PUBLIC_UMAMI_WEBSITE_ID is set (see components/layout/Analytics).
 * Payloads carry identifiers the site already publishes (slugs, repo names,
 * command names) and never free text typed by a visitor.
 */
export interface AnalyticsEvents {
  "outbound-click": { url: string };
  "contact-click": { method: "email" | "github" | "rss" };
  "feed-click": { location: string };
  "theme-toggle": { theme: "dark" | "light" };
  "palette-open": { via: "keyboard" | "button" };
  "palette-select": { item: string };
  "terminal-command": { command: string; surface: "card" | "page" };
  "project-open": { repo: string };
  "project-visit": { repo: string; target: "github" | "homepage" };
  "reading-open": { id: string };
  "reading-visit": { id: string };
  "book-visit": { title: string };
  "blog-tag-filter": { tag: string };
  "post-read-depth": { slug: string; depth: 25 | 50 | 75 | 100 };
  "toc-click": { slug: string; section: string };
  "not-found": { path: string };
}

export type AnalyticsEvent = keyof AnalyticsEvents;

/**
 * First-party path the tracker is served from and reports to. next.config.ts
 * rewrites it to the Umami host, so visitors' browsers only talk to this site.
 */
export const ANALYTICS_PATH = "/stats";

declare global {
  interface Window {
    umami?: { track: (event: string, data?: Record<string, unknown>) => void };
  }
}

const enabled = Boolean(process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID);

// Events fired before the tracker script has loaded (for example from an
// effect on first render) wait here and are sent once it is ready.
const pending: Array<[event: string, data: Record<string, unknown>]> = [];
let poll: ReturnType<typeof setInterval> | undefined;

function send(event: string, data: Record<string, unknown>): boolean {
  if (!window.umami) return false;
  try {
    window.umami.track(event, data);
  } catch {
    // Analytics must never break the page.
  }
  return true;
}

/** Record a custom event from client code. */
export function track<E extends AnalyticsEvent>(
  event: E,
  data: AnalyticsEvents[E],
): void {
  if (!enabled || typeof window === "undefined") return;
  if (send(event, data)) return;

  pending.push([event, data]);
  if (poll !== undefined) return;

  // Give the tracker ten seconds to appear, then drop whatever is queued
  // (it was blocked, or the visitor has opted out).
  let attempts = 0;
  poll = setInterval(() => {
    if (window.umami)
      for (const [name, payload] of pending.splice(0)) send(name, payload);
    if (window.umami || ++attempts >= 40) {
      clearInterval(poll);
      poll = undefined;
      pending.length = 0;
    }
  }, 250);
}

/**
 * Attributes that make the tracker record a click without any JavaScript of
 * ours, for server-rendered elements:
 *
 *   <a href={url} target="_blank" {...trackAttrs("project-visit", { repo, target: "github" })}>
 *
 * Only put these on buttons and on links that open in a new tab. On a
 * same-tab link the tracker replaces the navigation with a full page load,
 * which would defeat client-side routing; call `track()` from onClick instead.
 */
export function trackAttrs<E extends AnalyticsEvent>(
  event: E,
  data: AnalyticsEvents[E],
): Record<string, string> {
  const attrs: Record<string, string> = { "data-umami-event": event };
  for (const [key, value] of Object.entries(data)) {
    attrs[`data-umami-event-${key.toLowerCase()}`] = String(value);
  }
  return attrs;
}
