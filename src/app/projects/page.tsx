import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { Clock } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import ProjectsExplorer from "@/components/projects/ProjectsExplorer";
import { formatDate } from "@/lib/format";
import { getGitHubData } from "@/lib/github";
import { githubProfileUrl } from "@/lib/site";

// GitHub data is refreshed at most once an hour.
export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: "Projects",
  description: "Open source projects and experiments, pulled live from GitHub.",
  path: "/projects",
});

export default async function ProjectsPage() {
  const { repos, fetchedAt } = await getGitHubData();
  const count = `${repos.length} ${repos.length === 1 ? "repository" : "repositories"}`;

  return (
    <PageShell
      title="Projects"
      subtitle={repos.length > 0 ? count : "Open source work"}
    >
      {repos.length === 0 ? (
        <div className="bg-card border-2 border-border rounded-2xl shadow-nb p-5 text-muted">
          GitHub projects are temporarily unavailable. In the meantime,
          everything is on{" "}
          <a
            href={githubProfileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link font-semibold underline decoration-2 underline-offset-4"
          >
            GitHub
          </a>
          .
        </div>
      ) : (
        <>
          {fetchedAt && (
            <p className="mb-6 flex items-center gap-2 text-sm text-muted">
              <Clock className="w-4 h-4" aria-hidden />
              Last synced:{" "}
              <time dateTime={fetchedAt}>{formatDate(fetchedAt)}</time>
            </p>
          )}
          <ProjectsExplorer repos={repos} />
        </>
      )}
    </PageShell>
  );
}
