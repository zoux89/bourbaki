import Link from "next/link";
import {
  ArrowRight,
  Binary,
  BookOpen,
  Camera,
  Gamepad2,
  Github,
  Grid3x3,
  Hash,
  Library,
  PenLine,
  Terminal,
} from "lucide-react";
import ArcadeTeaser from "@/components/home/ArcadeTeaser";
import AutomataGrid from "@/components/home/AutomataGrid";
import BooksCarousel from "@/components/home/BooksCarousel";
import Connect from "@/components/home/Connect";
import GitHubProjects from "@/components/home/GitHubProjects";
import Radix from "@/components/home/Radix";
import ReadingStats from "@/components/home/ReadingStats";
import RuleExplorer from "@/components/home/RuleExplorer";
import Snapshots from "@/components/home/Snapshots";
import WritingsList from "@/components/home/WritingsList";
import PostCover from "@/components/blog/PostCover";
import JsonLd from "@/components/layout/JsonLd";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import TerminalWindow from "@/components/terminal/TerminalWindow";
import { buildTerminalData } from "@/components/terminal/data";
import Tile from "@/components/ui/Tile";
import { books } from "@/content/books";
import { posts } from "@/content/posts";
import { readings } from "@/content/readings";
import { getGitHubData } from "@/lib/github";
import { formatMonthYear } from "@/lib/format";
import { githubProfileUrl, site } from "@/lib/site";

// GitHub data is refreshed at most once an hour.
export const revalidate = 3600;

export default async function Home() {
  const { repos } = await getGitHubData();
  const [latest] = posts;
  const stats = [
    { label: "posts", value: posts.length },
    { label: "readings", value: readings.length },
    { label: "repos", value: repos.length },
  ];

  return (
    <div className="min-h-dvh flex flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              "@id": `${site.url}/#website`,
              url: site.url,
              name: site.name,
              description: site.description,
            },
            {
              "@type": "Person",
              "@id": `${site.url}/#person`,
              name: site.author,
              url: site.url,
              email: `mailto:${site.email}`,
              sameAs: [githubProfileUrl],
            },
          ],
        }}
      />
      <SiteHeader />

      <main id="main" className="flex-1">
        <div className="max-w-7xl mx-auto px-4 md:px-6 pt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Intro and the latest post */}
          <section className="md:col-span-2 bg-primary text-white border-3 border-border shadow-nb p-6 md:p-8 flex flex-col justify-between gap-6 animate-slide-in">
            <div>
              <h1 className="text-4xl md:text-5xl font-extrabold leading-[1.05] tracking-tight">
                CS, logic and games.
              </h1>
              <p className="mt-3 max-w-md text-white/85">
                {site.description.replace(" - ", " — ")}. Proofs, programs and
                things to play with.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/blog"
                className="press h-11 px-5 inline-flex items-center gap-2 bg-white text-[#0a0a0a] border-2 border-[#0a0a0a] shadow-[4px_4px_0_0_#0a0a0a] text-sm font-bold"
              >
                Read the blog
                <ArrowRight className="w-4 h-4" aria-hidden />
              </Link>
              <ul className="flex flex-wrap gap-2 font-mono text-xs">
                {stats.map((stat) => (
                  <li
                    key={stat.label}
                    className="border-2 border-white/80 px-2.5 py-1"
                  >
                    <span className="font-bold tabular-nums">{stat.value}</span>{" "}
                    {stat.label}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <Link
            href={`/blog/${latest.slug}`}
            className="lift group md:col-span-2 grid grid-cols-[2fr_3fr] bg-card border-3 border-border shadow-nb overflow-hidden animate-slide-in"
            style={{ animationDelay: "0.05s" }}
          >
            <div className="min-h-44 bg-primary border-r-3 border-border">
              <PostCover slug={latest.slug} className="w-full h-full" />
            </div>
            <div className="p-5 md:p-6 flex flex-col justify-center min-w-0">
              <p className="font-mono text-[11px] uppercase tracking-wide text-muted">
                <span className="mr-2 bg-foreground text-background px-1.5 py-0.5 font-bold">
                  New
                </span>
                {formatMonthYear(latest.date)} · {latest.readMinutes} min
              </p>
              <p className="mt-3 text-xl md:text-2xl font-bold leading-snug group-hover:text-link transition-colors">
                {latest.title}
              </p>
              <p className="mt-2 text-sm text-muted line-clamp-3">
                {latest.description}
              </p>
            </div>
          </Link>

          {/* Row 1 */}
          <Tile
            title="Game of Life"
            hint="Click cells, then play"
            icon={<Grid3x3 className="w-5 h-5" aria-hidden />}
          >
            <AutomataGrid />
          </Tile>
          <Tile
            title="GitHub Projects"
            hint="My open source work"
            icon={<Github className="w-5 h-5" aria-hidden />}
          >
            <GitHubProjects repos={repos} />
          </Tile>
          <Tile
            title="Writings"
            hint="Thoughts & explorations"
            icon={<PenLine className="w-5 h-5" aria-hidden />}
          >
            <WritingsList posts={posts} />
          </Tile>
          <Tile
            title="Bookshelf"
            hint="What I am reading"
            icon={<BookOpen className="w-5 h-5" aria-hidden />}
          >
            <BooksCarousel books={books} />
          </Tile>

          {/* Row 2 */}
          <Tile
            title="Terminal"
            hint="Try `help`"
            icon={<Terminal className="w-5 h-5" aria-hidden />}
          >
            <TerminalWindow data={buildTerminalData(repos)} />
          </Tile>
          <Tile
            title="Reading List"
            hint="Papers, blogs & articles"
            icon={<Library className="w-5 h-5" aria-hidden />}
          >
            <ReadingStats />
          </Tile>
          <Tile
            title="Arcade"
            hint="Two games"
            icon={<Gamepad2 className="w-5 h-5" aria-hidden />}
          >
            <ArcadeTeaser />
          </Tile>
          <Tile
            title="Snapshot"
            hint="Seen lately"
            icon={<Camera className="w-5 h-5" aria-hidden />}
          >
            <Snapshots />
          </Tile>

          {/* Row 3 */}
          <Tile
            title="Rule Explorer"
            hint="Drag the slider through all 256 automata"
            icon={<Binary className="w-5 h-5" aria-hidden />}
            className="md:col-span-2"
          >
            <RuleExplorer />
          </Tile>
          <Tile
            title="Radix"
            hint="One number, four bases"
            icon={<Hash className="w-5 h-5" aria-hidden />}
          >
            <Radix />
          </Tile>
          <Tile title="Contact" labelBelow>
            <Connect />
          </Tile>
        </div>
      </main>

      <SiteFooter width="max-w-7xl" className="mt-16 px-4 md:px-6" />
    </div>
  );
}
