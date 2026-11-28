import Link from "next/link";
import { ExternalLink, Star } from "lucide-react";
import type { Repo } from "@/lib/github";
import { languageColor } from "@/lib/languageColors";
import { trackAttrs } from "@/lib/analytics";

/** Repositories fetched on the server, as a stack of outlined rows. */
export default function GitHubProjects({ repos }: { repos: Repo[] }) {
  return (
    <div className="w-full h-full flex flex-col">
      {repos.length === 0 ? (
        <p className="flex-1 text-sm text-muted">
          Repositories are unavailable right now.
        </p>
      ) : (
        <ul className="flex-1 space-y-2.5">
          {repos.slice(0, 4).map((repo) => (
            <li key={repo.name}>
              <a
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group/repo block border-2 border-border p-3 transition-colors hover:bg-primary hover:text-white"
                {...trackAttrs("project-visit", {
                  repo: repo.name,
                  target: "github",
                })}
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">
                      {repo.name}
                    </span>
                    <span className="block truncate text-xs text-muted group-hover/repo:text-white/80">
                      {repo.description || "No description"}
                    </span>
                  </span>
                  <ExternalLink
                    className="w-4 h-4 shrink-0 opacity-0 transition-opacity group-hover/repo:opacity-100"
                    aria-hidden
                  />
                </span>
                <span className="mt-2 flex items-center gap-3 text-xs text-muted group-hover/repo:text-white/80">
                  {repo.language && (
                    <span className="flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 border border-border"
                        style={{
                          backgroundColor: languageColor(repo.language),
                        }}
                        aria-hidden
                      />
                      {repo.language}
                    </span>
                  )}
                  {repo.stars > 0 && (
                    <span className="flex items-center gap-1">
                      <Star className="w-3 h-3" aria-hidden />
                      <span className="sr-only">Stars:</span>
                      {repo.stars}
                    </span>
                  )}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <Link
        href="/projects"
        className="pill-strong mt-4 h-10 w-full inline-flex items-center justify-center text-sm"
      >
        View all projects
      </Link>
    </div>
  );
}
