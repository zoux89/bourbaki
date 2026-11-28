import "katex/dist/katex.min.css";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getAdjacentPosts, type PostMeta } from "@/content/posts";
import { formatMonthYear } from "@/lib/format";
import PostCover from "./PostCover";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import MathOverflow from "./MathOverflow";
import ReadingProgress from "./ReadingProgress";
import TableOfContents from "./TableOfContents";

const BODY_ID = "post-body";

function AdjacentLink({
  post,
  direction,
}: {
  post: PostMeta;
  direction: "newer" | "older";
}) {
  const newer = direction === "newer";
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`group press block bg-card border-3 border-border shadow-nb p-5 transition-colors hover:bg-primary hover:text-white ${
        newer ? "" : "sm:text-right sm:col-start-2"
      }`}
    >
      <span
        className={`flex items-center gap-1.5 text-xs text-muted ${newer ? "" : "sm:justify-end"}`}
      >
        {newer && <ArrowLeft className="w-3.5 h-3.5" aria-hidden />}
        {newer ? "Newer" : "Older"}
        {!newer && <ArrowRight className="w-3.5 h-3.5" aria-hidden />}
      </span>
      <span className="mt-1 block font-semibold tracking-tight text-foreground group-hover:text-link transition-colors">
        {post.title}
      </span>
    </Link>
  );
}

/** Page frame shared by every post: header, cover, contents, neighbours. */
export default function PostLayout({
  post,
  children,
}: {
  post: PostMeta;
  children: ReactNode;
}) {
  const { newer, older } = getAdjacentPosts(post.slug);

  return (
    <div className="min-h-dvh flex flex-col">
      <ReadingProgress slug={post.slug} targetId={BODY_ID} />
      <MathOverflow targetId={BODY_ID} />
      <SiteHeader />

      <div className="w-full max-w-3xl xl:max-w-[72rem] mx-auto px-4 md:px-6 flex-1 xl:grid xl:grid-cols-[minmax(0,46rem)_14rem] xl:justify-between xl:gap-12">
        <main id="main" className="min-w-0">
          <article>
            <header className="pt-12 md:pt-20 pb-8 animate-slide-in">
              <p className="text-sm text-muted">
                {post.kind} ·{" "}
                <time dateTime={post.date}>{formatMonthYear(post.date)}</time> ·{" "}
                {post.readMinutes} min read
              </p>
              <h1 className="mt-4 text-4xl md:text-[3.4rem] font-extrabold tracking-tight leading-[1.04] text-foreground">
                {post.title}
              </h1>
              <p className="mt-4 text-lg md:text-xl text-muted">
                {post.subtitle}
              </p>
              <ul className="flex flex-wrap gap-1.5 mt-6" aria-label="Tags">
                {post.tags.map((tag) => (
                  <li
                    key={tag}
                    className="border-2 border-border bg-card px-2.5 py-0.5 font-mono text-xs uppercase tracking-wide text-foreground"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </header>

            <div
              data-cover-host
              className="mb-12 h-44 md:h-64 overflow-hidden bg-primary border-3 border-border shadow-nb animate-slide-in"
              style={{ animationDelay: "0.1s" }}
            >
              <PostCover slug={post.slug} cell={5} />
            </div>

            <div id={BODY_ID} className="text-foreground leading-relaxed">
              {children}
            </div>
          </article>

          {(newer || older) && (
            <nav
              aria-label="More posts"
              className="mt-16 grid gap-3 sm:grid-cols-2"
            >
              {newer && <AdjacentLink post={newer} direction="newer" />}
              {older && <AdjacentLink post={older} direction="older" />}
            </nav>
          )}

          <div className="mt-8">
            <Link
              href="/blog"
              className="pill-soft h-10 px-4 inline-flex items-center gap-2 text-sm"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden />
              All posts
            </Link>
          </div>
        </main>

        <aside className="hidden xl:block pt-20">
          <TableOfContents slug={post.slug} targetId={BODY_ID} />
        </aside>
      </div>

      <SiteFooter width="max-w-[72rem]" className="mt-16 px-4 md:px-6" />
    </div>
  );
}
