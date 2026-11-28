"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

/**
 * Records clicks on links that leave the site, including the ones written
 * inline in posts. Links that already carry their own `data-umami-event` are
 * left to the tracker so they are not counted twice. Only host and path are
 * sent; query strings are dropped.
 */
export default function OutboundTracker() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      if (
        !(anchor instanceof HTMLAnchorElement) ||
        anchor.hasAttribute("data-umami-event")
      )
        return;
      if (
        !/^https?:$/.test(anchor.protocol) ||
        anchor.host === window.location.host
      )
        return;
      track("outbound-click", { url: `${anchor.host}${anchor.pathname}` });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
