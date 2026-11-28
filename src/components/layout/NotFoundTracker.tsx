"use client";

import { useEffect, useSyncExternalStore } from "react";
import { track } from "@/lib/analytics";

const subscribe = () => () => {};

/**
 * Shows the missing path in the 404 message and reports it, so broken links
 * can be found and fixed. The 404 page is prerendered once for every missing
 * URL, so the path is only known in the browser.
 */
export default function NotFoundTracker() {
  const pathname = useSyncExternalStore(
    subscribe,
    () => window.location.pathname,
    () => "",
  );

  useEffect(() => {
    if (pathname) track("not-found", { path: pathname });
  }, [pathname]);

  return <>{pathname}</>;
}
