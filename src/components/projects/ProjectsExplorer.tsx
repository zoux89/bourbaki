"use client";

import { useState } from "react";
import { Clock, ExternalLink, File, Folder, Github, Star } from "lucide-react";
import { tagClass } from "@/lib/classes";
import Modal from "@/components/ui/Modal";
import { track, trackAttrs } from "@/lib/analytics";
import { formatDate } from "@/lib/format";
import type { Repo } from "@/lib/github";
import { languageColor } from "@/lib/languageColors";

const FEATURED_COUNT = 3;
const TREE_PREVIEW = 6;

const tagsOf = (repo: Repo) =>
  repo.topics.length > 0 ? repo.topics.slice(0, 4) : [repo.language || "Code"];

function LanguageDot({
  language,
  size = "w-3 h-3",
}: {
  language: string | null;
  size?: string;
}) {
  if (!language) return null;
  return (
    <span
      className={`${size} rounded-full shrink-0`}
      style={{ backgroundColor: languageColor(language) }}
      aria-hidden
    />
  );
}

/** Links that sit above the card's stretched "open details" button. */
function RepoLinks({ repo }: { repo: Repo }) {
  const linkClass =
    "relative z-10 text-muted hover:text-link transition-colors";
  return (
    <div className="flex items-center gap-2">
      {repo.homepage && (
        <a
          href={repo.homepage}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${repo.name} website`}
          className={linkClass}
          {...trackAttrs("project-visit", {
            repo: repo.name,
            target: "homepage",
          })}
        >
          <ExternalLink className="w-4 h-4" aria-hidden />
        </a>
      )}
      <a
        href={repo.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${repo.name} on GitHub`}
        className={linkClass}
        {...trackAttrs("project-visit", { repo: repo.name, target: "github" })}
      >
        <Github className="w-4 h-4" aria-hidden />
      </a>
    </div>
  );
}

const cardClass =
  "lift relative bg-card border-2 border-border shadow-nb animate-slide-in";
// The button's ::after covers the whole card, making the card one large target.
const openButtonClass =
  "text-left after:absolute after:inset-0 after:content-['']";

/** Featured and other repositories, with a details dialog. */
export default function ProjectsExplorer({ repos }: { repos: Repo[] }) {
  const [selected, setSelected] = useState<Repo | null>(null);

  const open = (repo: Repo) => {
    setSelected(repo);
    track("project-open", { repo: repo.name });
  };

  const featured = repos.slice(0, FEATURED_COUNT);
  const others = repos.slice(FEATURED_COUNT);

  return (
    <>
      <section aria-labelledby="featured-heading" className="mb-12">
        <h2
          id="featured-heading"
          className="text-sm font-bold font-mono uppercase tracking-wider text-foreground mb-6 flex items-center gap-2"
        >
          <Star className="w-5 h-5 text-link" aria-hidden />
          Featured
        </h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((repo, index) => (
            <li
              key={repo.name}
              className={`${cardClass} p-6 flex flex-col h-full`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flex items-start justify-between mb-3">
                <Folder className="w-6 h-6 text-link" aria-hidden />
                <RepoLinks repo={repo} />
              </div>

              <h3 className="text-foreground font-bold text-lg mb-2">
                <button
                  type="button"
                  onClick={() => open(repo)}
                  aria-haspopup="dialog"
                  className={openButtonClass}
                >
                  {repo.name}
                </button>
              </h3>
              <p className="text-muted text-sm flex-grow mb-4">
                {repo.description || "No description"}
              </p>

              <ul className="flex flex-wrap gap-2 mb-4" aria-label="Topics">
                {tagsOf(repo)
                  .slice(0, 3)
                  .map((tag) => (
                    <li key={tag} className={`${tagClass} text-muted`}>
                      {tag}
                    </li>
                  ))}
              </ul>

              <div className="flex items-center gap-4 text-sm text-muted">
                {repo.language && (
                  <span className="flex items-center gap-1">
                    <LanguageDot language={repo.language} />
                    {repo.language}
                  </span>
                )}
                {repo.stars > 0 && (
                  <span className="flex items-center gap-1">
                    <Star className="w-4 h-4" aria-hidden />
                    <span className="sr-only">Stars:</span>
                    {repo.stars}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {others.length > 0 && (
        <section aria-labelledby="other-heading">
          <h2
            id="other-heading"
            className="text-sm font-bold font-mono uppercase tracking-wider text-foreground mb-6 flex items-center gap-2"
          >
            <Folder className="w-5 h-5 text-muted" aria-hidden />
            Other Projects
          </h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {others.map((repo, index) => (
              <li
                key={repo.name}
                className={`${cardClass} p-4 flex items-center gap-4`}
                style={{
                  animationDelay: `${(featured.length + index) * 0.1}s`,
                }}
              >
                <Folder className="w-5 h-5 text-link shrink-0" aria-hidden />
                <div className="flex-1 min-w-0">
                  <h3 className="text-foreground font-semibold truncate">
                    <button
                      type="button"
                      onClick={() => open(repo)}
                      aria-haspopup="dialog"
                      className={openButtonClass}
                    >
                      {repo.name}
                    </button>
                  </h3>
                  <p className="text-muted text-sm truncate">
                    {repo.description || "No description"}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <LanguageDot language={repo.language} />
                  {repo.stars > 0 && (
                    <span className="text-sm text-muted flex items-center gap-1">
                      <Star className="w-3 h-3" aria-hidden />
                      <span className="sr-only">Stars:</span>
                      {repo.stars}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Modal
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.name}
        subtitle={
          selected && (
            <span className="flex items-center gap-2 flex-wrap">
              {selected.language && (
                <>
                  <LanguageDot language={selected.language} />
                  {selected.language}
                  <span aria-hidden>·</span>
                </>
              )}
              <Clock className="w-3 h-3" aria-hidden />
              Updated {formatDate(selected.lastUpdated)}
            </span>
          )
        }
      >
        {selected && (
          <>
            <p className="text-muted mb-4">
              {selected.description || "No description"}
            </p>

            {selected.tree.length > 0 && (
              <div className="bg-background border-2 border-border rounded-2xl p-3 mb-4 font-mono text-sm">
                <div className="text-muted mb-2">Files:</div>
                <ul>
                  {selected.tree.slice(0, TREE_PREVIEW).map((item) => (
                    <li
                      key={item.path}
                      className="flex items-center gap-2 text-foreground"
                    >
                      {item.type === "tree" ? (
                        <Folder
                          className="w-3.5 h-3.5 text-link shrink-0"
                          aria-label="Folder"
                        />
                      ) : (
                        <File
                          className="w-3.5 h-3.5 text-muted shrink-0"
                          aria-label="File"
                        />
                      )}
                      <span className="truncate">{item.path}</span>
                    </li>
                  ))}
                </ul>
                {selected.tree.length > TREE_PREVIEW && (
                  <div className="text-muted">
                    ... and {selected.tree.length - TREE_PREVIEW} more
                  </div>
                )}
              </div>
            )}

            <ul className="flex flex-wrap gap-2 mb-6" aria-label="Topics">
              {tagsOf(selected).map((tag) => (
                <li key={tag} className={`${tagClass} text-foreground`}>
                  {tag}
                </li>
              ))}
            </ul>

            <div className="flex gap-3 pb-1 pr-1">
              {selected.homepage && (
                <a
                  href={selected.homepage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="press flex-1 bg-primary border-2 border-border rounded-2xl py-2 text-white font-bold flex items-center justify-center gap-2 shadow-nb"
                  {...trackAttrs("project-visit", {
                    repo: selected.name,
                    target: "homepage",
                  })}
                >
                  <ExternalLink className="w-4 h-4" aria-hidden />
                  Live Demo
                </a>
              )}
              <a
                href={selected.url}
                target="_blank"
                rel="noopener noreferrer"
                className="press flex-1 bg-card border-2 border-border rounded-2xl py-2 text-foreground font-bold flex items-center justify-center gap-2 hover:bg-foreground hover:text-background shadow-nb"
                {...trackAttrs("project-visit", {
                  repo: selected.name,
                  target: "github",
                })}
              >
                <Github className="w-4 h-4" aria-hidden />
                Source Code
              </a>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
