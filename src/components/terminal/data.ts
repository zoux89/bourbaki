import nextPackage from "next/package.json";
import { posts } from "@/content/posts";
import { readings } from "@/content/readings";
import { formatShortMonthYear } from "@/lib/format";
import type { Repo } from "@/lib/github";
import { site } from "@/lib/site";
import type { TerminalData } from "./engine";

/** Gathers what the terminal can show. Runs on the server; the result is passed to the client as props. */
export function buildTerminalData(repos: Repo[]): TerminalData {
  return {
    repos: repos.map((repo) => {
      const files = repo.tree
        .map((item) => (item.type === "tree" ? `${item.path}/` : item.path))
        .slice(0, 12);
      if (!files.some((file) => file.toLowerCase() === "readme.md"))
        files.unshift("README.md");
      return {
        name: repo.name,
        description: repo.description,
        language: repo.language,
        stars: repo.stars,
        url: repo.url,
        topics: repo.topics,
        files,
      };
    }),
    posts: posts.map((post) => ({
      slug: post.slug,
      title: post.title,
      description: post.description,
      date: formatShortMonthYear(post.date),
      readMinutes: post.readMinutes,
    })),
    readings: readings.map(({ id, title, author, type, source, url }) => ({
      id,
      title,
      author,
      type,
      source,
      url,
    })),
    site: {
      name: site.name,
      handle: site.handle,
      tagline: site.tagline,
      email: site.email,
      github: site.github,
    },
    frameworkVersion: nextPackage.version.split(".")[0],
  };
}
