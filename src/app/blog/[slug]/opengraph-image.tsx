import { getPost, posts } from "@/content/posts";
import { formatMonthYear } from "@/lib/format";
import { ogContentType, ogSize, renderOgImage } from "@/lib/og";
import { site } from "@/lib/site";

export const alt = `Post on ${site.name}`;
export const size = ogSize;
export const contentType = ogContentType;

// Rendered once per post at build time.
export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return renderOgImage({ title: site.name });

  return renderOgImage({
    title: post.title,
    subtitle: post.subtitle,
    chips: post.tags,
    footer: `${formatMonthYear(post.date)} · ${post.readMinutes} min read`,
  });
}
