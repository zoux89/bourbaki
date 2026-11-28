import type { MetadataRoute } from "next";
import { posts } from "@/content/posts";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const latestPost = posts[0]?.date;
  const pages = ["/", "/blog", "/projects", "/readings", "/terminal"].map(
    (path) => ({
      url: absoluteUrl(path),
      lastModified: path === "/" || path === "/blog" ? latestPost : undefined,
      changeFrequency: "monthly" as const,
      priority: path === "/" ? 1 : 0.7,
    }),
  );

  return [
    ...pages,
    ...posts.map((post) => ({
      url: absoluteUrl(`/blog/${post.slug}`),
      lastModified: post.date,
      changeFrequency: "yearly" as const,
      priority: 0.8,
    })),
  ];
}
