import type { Metadata } from "next";
import { feedPath, site } from "./site";

const feedAlternate = {
  "application/rss+xml": [{ url: feedPath, title: `${site.name} RSS feed` }],
};

/** Canonical URL plus the RSS link. A page's `alternates` replaces its parent's, so both go together. */
export function alternates(path: string): NonNullable<Metadata["alternates"]> {
  return { canonical: path, types: feedAlternate };
}

interface PageMetadataInput {
  /** Omit on the home page to use the site name alone. */
  title?: string;
  description: string;
  path: string;
}

/**
 * Metadata for a listing page. Open Graph fields are spelled out in full
 * because a page-level `openGraph` object replaces the layout's rather than
 * merging with it.
 */
export function pageMetadata({
  title,
  description,
  path,
}: PageMetadataInput): Metadata {
  const fullTitle = title ? `${title} · ${site.name}` : site.name;
  const image = {
    url: "/opengraph-image",
    width: 1200,
    height: 630,
    alt: site.name,
  };
  return {
    ...(title ? { title } : {}),
    description,
    alternates: alternates(path),
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: "en_US",
      url: path,
      title: fullTitle,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image.url],
    },
  };
}
