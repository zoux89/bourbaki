import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PostLayout from "@/components/blog/PostLayout";
import JsonLd from "@/components/layout/JsonLd";
import { getPost, posts } from "@/content/posts";
import { postBodies } from "@/content/posts/bodies";
import { alternates } from "@/lib/metadata";
import { absoluteUrl, site } from "@/lib/site";

interface PageProps {
  params: Promise<{ slug: string }>;
}

// Every post is known at build time; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};

  const url = `/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
    alternates: alternates(url),
    openGraph: {
      type: "article",
      siteName: site.name,
      locale: "en_US",
      url,
      title: post.title,
      description: post.description,
      publishedTime: post.date,
      authors: [site.author],
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
    },
  };
}

export default async function PostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPost(slug);
  const loadBody = postBodies[slug];
  if (!post || !loadBody) notFound();

  const { default: Body } = await loadBody();
  const url = absoluteUrl(`/blog/${post.slug}`);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.description,
          datePublished: post.date,
          keywords: post.tags.join(", "),
          url,
          mainEntityOfPage: url,
          image: `${url}/opengraph-image`,
          author: { "@type": "Person", name: site.author, url: site.url },
          publisher: { "@type": "Person", name: site.author, url: site.url },
        }}
      />
      <PostLayout post={post}>
        <Body />
      </PostLayout>
    </>
  );
}
