import type { MetadataRoute } from "next";
import { ANALYTICS_PATH } from "@/lib/analytics";
import { absoluteUrl, site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: [`${ANALYTICS_PATH}/`] }],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: site.url,
  };
}
