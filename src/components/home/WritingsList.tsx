import Link from "next/link";
import type { PostMeta } from "@/content/posts";
import { formatShortMonthYear } from "@/lib/format";

/** The latest posts as a stack of outlined rows. */
export default function WritingsList({ posts }: { posts: PostMeta[] }) {
  return (
    <div className="w-full h-full flex flex-col">
      <ul className="flex-1 space-y-2.5">
        {posts.slice(0, 4).map((post) => (
          <li key={post.slug}>
            <Link
              href={`/blog/${post.slug}`}
              className="group/post block border-2 border-border p-3 transition-colors hover:bg-primary hover:text-white"
            >
              <span className="block text-sm font-semibold leading-snug line-clamp-2">
                {post.title}
              </span>
              <span className="mt-1.5 block font-mono text-[11px] uppercase tracking-wide text-muted group-hover/post:text-white/80">
                {formatShortMonthYear(post.date)} · {post.readMinutes} min
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href="/blog"
        className="pill-strong mt-4 h-10 w-full inline-flex items-center justify-center text-sm"
      >
        View all posts
      </Link>
    </div>
  );
}
