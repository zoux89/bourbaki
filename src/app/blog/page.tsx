import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import PageShell from "@/components/layout/PageShell";
import PostList from "@/components/blog/PostList";
import { posts } from "@/content/posts";

export const metadata: Metadata = pageMetadata({
  title: "Blog",
  description:
    "Thoughts and explorations in theoretical computer science, logic and mathematics.",
  path: "/blog",
});

export default function BlogPage() {
  return (
    <PageShell
      title="Blog"
      subtitle="Thoughts & explorations"
      width="max-w-4xl"
    >
      <PostList posts={posts} />
    </PageShell>
  );
}
