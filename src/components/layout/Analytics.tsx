import Script from "next/script";
import { ANALYTICS_PATH } from "@/lib/analytics";
import { site } from "@/lib/site";
import OutboundTracker from "./OutboundTracker";

/**
 * Umami analytics. Renders nothing unless NEXT_PUBLIC_UMAMI_WEBSITE_ID is set,
 * so the site makes no analytics requests until tracking is switched on.
 *
 * The tracker is cookieless. It is loaded from, and reports to, this site's
 * own /stats path (rewritten to Umami in next.config.ts), only counts visits
 * on the production hostname, and honours the browser's Do Not Track setting.
 * Page views on client-side navigation are recorded by the tracker itself.
 */
export default function Analytics() {
  const websiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
  if (!websiteId) return null;

  const { hostname } = new URL(site.url);
  // Comma-separated hostnames to count; anything else (localhost, previews) is ignored.
  const domains =
    process.env.NEXT_PUBLIC_UMAMI_DOMAINS ?? `${hostname},www.${hostname}`;

  return (
    <>
      <Script
        src={`${ANALYTICS_PATH}/script.js`}
        strategy="afterInteractive"
        data-website-id={websiteId}
        data-host-url={ANALYTICS_PATH}
        data-domains={domains || undefined}
        data-do-not-track="true"
      />
      <OutboundTracker />
    </>
  );
}
