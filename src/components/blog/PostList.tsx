"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import PostCover from "@/components/blog/PostCover";
import type { PostMeta } from "@/content/posts";
import { formatShortMonthYear } from "@/lib/format";
import { track } from "@/lib/analytics";

function Meta({ post }: { post: PostMeta }) {
  return (
    <p className="text-xs text-muted">
      <time dateTime={post.date}>{formatShortMonthYear(post.date)}</time> ·{" "}
      {post.readMinutes} min read
    </p>
  );
}

/** Featured post, tag filter and the list of posts for the blog index. */
export default function PostList({ posts }: { posts: PostMeta[] }) {
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const allTags = Array.from(new Set(posts.flatMap((post) => post.tags)));
  const filteredPosts = selectedTag
    ? posts.filter((post) => post.tags.includes(selectedTag))
    : posts;
  const featuredPost = posts.find((post) => post.featured);

  const selectTag = (tag: string | null) => {
    setSelectedTag(tag);
    if (tag) track("blog-tag-filter", { tag });
  };

  return (
    <>
      {featuredPost && !selectedTag && (
        <section aria-label="Featured post" className="mb-12 animate-slide-in">
          <Link
            href={`/blog/${featuredPost.slug}`}
            data-cover-host
            className="group grid md:grid-cols-[1.1fr_1fr] overflow-hidden lift bg-card border-3 border-border shadow-nb"
          >
            <div className="h-56 md:h-auto md:min-h-80 bg-primary">
              <PostCover slug={featuredPost.slug} />
            </div>
            <div className="p-6 md:p-10 flex flex-col justify-center">
              <p className="text-xs text-muted">
                <span className="mr-2 bg-primary px-2 py-0.5 font-medium text-white">
                  Featured
                </span>
                {formatShortMonthYear(featuredPost.date)} ·{" "}
                {featuredPost.readMinutes} min read
              </p>
              <h2 className="mt-4 text-3xl md:text-4xl font-extrabold tracking-tight leading-[1.08]">
                {featuredPost.title}
              </h2>
              <p className="mt-4 text-muted">{featuredPost.description}</p>
              <span className="pill-strong mt-6 h-10 px-5 self-start inline-flex items-center gap-1.5 text-sm">
                Read article
                <ArrowUpRight
                  className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden
                />
              </span>
            </div>
          </Link>
        </section>
      )}

      <section
        aria-label="Filter by tag"
        className="mb-8 animate-slide-in"
        style={{ animationDelay: "0.1s" }}
      >
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => selectTag(null)}
            aria-pressed={!selectedTag}
            className={`h-8 px-3.5 text-sm ${!selectedTag ? "pill-strong" : "pill-soft"}`}
          >
            All
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => selectTag(tag === selectedTag ? null : tag)}
              aria-pressed={selectedTag === tag}
              className={`h-8 px-3.5 text-sm ${selectedTag === tag ? "pill-strong" : "pill-soft"}`}
            >
              {tag}
            </button>
          ))}
        </div>
      </section>

      <section
        aria-label="Posts"
        aria-live="polite"
        className="divide-y divide-border border-y border-border"
      >
        {filteredPosts.map((post, index) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            data-cover-host
            className="group grid grid-cols-[5rem_1fr] sm:grid-cols-[7rem_1fr_auto] items-center gap-4 sm:gap-6 py-5 animate-slide-in"
            style={{ animationDelay: `${(index + 2) * 0.06}s` }}
          >
            <div className="h-20 sm:h-24 rounded-2xl overflow-hidden bg-primary transition-transform duration-300 group-hover:scale-[1.03]">
              <PostCover slug={post.slug} cell={3} />
            </div>
            <article className="min-w-0">
              <Meta post={post} />
              <h2 className="mt-1 text-lg md:text-xl font-semibold tracking-tight group-hover:text-link transition-colors">
                {post.title}
              </h2>
              <p className="mt-1 text-sm text-muted line-clamp-2">
                {post.description}
              </p>
              <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Tags">
                {post.tags.map((tag) => (
                  <li
                    key={tag}
                    className="border border-border px-2 py-px font-mono text-[11px] uppercase tracking-wide text-muted"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </article>
            <span
              aria-hidden
              className="hidden sm:flex w-10 h-10 bg-card border-2 border-border shadow-nb-sm items-center justify-center text-muted transition-colors group-hover:bg-strong group-hover:text-strong-text"
            >
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </Link>
        ))}
      </section>
    </>
  );
}
