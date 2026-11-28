import { unstable_cache } from "next/cache";
import { site } from "./site";

/**
 * GitHub data for the projects views and the terminal, fetched on the server
 * and cached for an hour. Nothing here is reachable from the browser, so the
 * token never leaves the server.
 */

export interface TreeItem {
  path: string;
  type: "blob" | "tree";
}

export interface Repo {
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  url: string;
  homepage: string | null;
  topics: string[];
  lastUpdated: string;
  tree: TreeItem[];
}

export interface GitHubData {
  repos: Repo[];
  /** ISO timestamp of the fetch, or null when GitHub could not be reached. */
  fetchedAt: string | null;
  /** `pinned`: profile pins (needs a token). `recent`: public fallback. */
  source: "pinned" | "recent" | "none";
}

const API = "https://api.github.com";
const REVALIDATE_SECONDS = 60 * 60;
const MAX_REPOS = 6;
const MAX_TREE_ITEMS = 20;

interface RepoSummary extends Omit<Repo, "tree"> {
  owner: string;
  defaultBranch: string;
}

function headers(token?: string): HeadersInit {
  return {
    Accept: "application/vnd.github+json",
    "User-Agent": "bourbaki-site",
    "X-GitHub-Api-Version": "2022-11-28",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function rest<T>(path: string, token?: string): Promise<T> {
  const res = await fetch(`${API}${path}`, { headers: headers(token) });
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  return res.json() as Promise<T>;
}

const PINNED_REPOS_QUERY = `
  query PinnedRepositories($username: String!) {
    user(login: $username) {
      pinnedItems(first: ${MAX_REPOS}, types: REPOSITORY) {
        nodes {
          ... on Repository {
            name
            description
            url
            homepageUrl
            stargazerCount
            pushedAt
            defaultBranchRef { name }
            owner { login }
            primaryLanguage { name }
            repositoryTopics(first: 10) { nodes { topic { name } } }
          }
        }
      }
    }
  }
`;

interface PinnedRepoNode {
  name: string;
  description: string | null;
  url: string;
  homepageUrl: string | null;
  stargazerCount: number;
  pushedAt: string;
  defaultBranchRef: { name: string } | null;
  owner: { login: string };
  primaryLanguage: { name: string } | null;
  repositoryTopics: { nodes: Array<{ topic: { name: string } } | null> };
}

interface PinnedReposResponse {
  data?: {
    user: { pinnedItems: { nodes: Array<PinnedRepoNode | null> } } | null;
  };
  errors?: Array<{ message: string }>;
}

// Profile pins are only exposed through GraphQL, which always needs a token.
async function fetchPinnedRepos(
  username: string,
  token: string,
): Promise<RepoSummary[]> {
  const res = await fetch(`${API}/graphql`, {
    method: "POST",
    headers: { ...headers(token), "Content-Type": "application/json" },
    body: JSON.stringify({
      query: PINNED_REPOS_QUERY,
      variables: { username },
    }),
  });
  if (!res.ok) throw new Error(`GitHub GraphQL ${res.status}`);

  const body = (await res.json()) as PinnedReposResponse;
  if (body.errors?.length)
    throw new Error(`GitHub GraphQL: ${body.errors[0].message}`);
  if (!body.data?.user)
    throw new Error(`GitHub user "${username}" was not found`);

  return body.data.user.pinnedItems.nodes
    .filter((node): node is PinnedRepoNode => node !== null)
    .map((node) => ({
      name: node.name,
      description: node.description,
      language: node.primaryLanguage?.name ?? null,
      stars: node.stargazerCount,
      url: node.url,
      homepage: node.homepageUrl || null,
      topics: node.repositoryTopics.nodes
        .filter((topic): topic is { topic: { name: string } } => topic !== null)
        .map((topic) => topic.topic.name),
      lastUpdated: node.pushedAt,
      owner: node.owner.login,
      defaultBranch: node.defaultBranchRef?.name ?? "main",
    }));
}

interface RestRepo {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  html_url: string;
  homepage: string | null;
  topics?: string[];
  pushed_at: string;
  default_branch: string;
  fork: boolean;
  archived: boolean;
  owner: { login: string };
}

// Public fallback for when there is no usable token: the owner's own
// repositories, most starred first, then most recently pushed.
async function fetchRecentRepos(username: string): Promise<RepoSummary[]> {
  const repos = await rest<RestRepo[]>(
    `/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=30&type=owner`,
  );
  return repos
    .filter(
      (repo) => !repo.fork && !repo.archived && !repo.name.startsWith("."),
    )
    .sort(
      (a, b) =>
        b.stargazers_count - a.stargazers_count ||
        b.pushed_at.localeCompare(a.pushed_at),
    )
    .slice(0, MAX_REPOS)
    .map((repo) => ({
      name: repo.name,
      description: repo.description,
      language: repo.language,
      stars: repo.stargazers_count,
      url: repo.html_url,
      homepage: repo.homepage || null,
      topics: repo.topics ?? [],
      lastUpdated: repo.pushed_at,
      owner: repo.owner.login,
      defaultBranch: repo.default_branch,
    }));
}

// Top level of the repository only; a missing tree is not worth failing over.
async function fetchRepoTree(
  repo: RepoSummary,
  token?: string,
): Promise<TreeItem[]> {
  try {
    const data = await rest<{ tree: TreeItem[] }>(
      `/repos/${repo.owner}/${repo.name}/git/trees/${encodeURIComponent(repo.defaultBranch)}`,
      token,
    );
    return data.tree
      .slice(0, MAX_TREE_ITEMS)
      .map(({ path, type }) => ({ path, type }));
  } catch {
    return [];
  }
}

async function loadGitHubData(username: string): Promise<GitHubData> {
  let token = process.env.GITHUB_TOKEN || undefined;
  let source: GitHubData["source"] = "pinned";
  let summaries: RepoSummary[];

  try {
    if (!token) throw new Error("GITHUB_TOKEN is not set");
    summaries = await fetchPinnedRepos(username, token);
  } catch (error) {
    // Never log the token or request headers; the message alone is safe.
    console.warn(
      `GitHub pins unavailable (${error instanceof Error ? error.message : "unknown error"}); showing public repositories instead.`,
    );
    token = undefined; // a rejected token would fail the public endpoints too
    source = "recent";
    summaries = await fetchRecentRepos(username);
  }

  const repos = await Promise.all(
    summaries.map(async ({ owner, defaultBranch, ...repo }): Promise<Repo> => ({
      ...repo,
      tree: await fetchRepoTree({ owner, defaultBranch, ...repo }, token),
    })),
  );

  return { repos, fetchedAt: new Date().toISOString(), source };
}

const cachedGitHubData = unstable_cache(loadGitHubData, ["github-data"], {
  revalidate: REVALIDATE_SECONDS,
  tags: ["github"],
});

/**
 * Pinned repositories with their top-level file listing. Never throws: when
 * GitHub is unreachable the result is empty and callers show an empty state.
 * Failures are thrown inside the cache boundary so they are not cached.
 */
export async function getGitHubData(): Promise<GitHubData> {
  try {
    // The username is an argument so that it is part of the cache key.
    return await cachedGitHubData(process.env.GITHUB_USERNAME || site.github);
  } catch {
    console.error("GitHub data unavailable");
    return { repos: [], fetchedAt: null, source: "none" };
  }
}
