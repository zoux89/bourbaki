import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import TerminalScreen from "@/components/terminal/TerminalScreen";
import { buildTerminalData } from "@/components/terminal/data";
import { getGitHubData } from "@/lib/github";

export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: "Terminal",
  description:
    "Explore the site from a shell: list posts, browse projects, open readings.",
  path: "/terminal",
});

export default async function TerminalPage() {
  const { repos } = await getGitHubData();
  return <TerminalScreen data={buildTerminalData(repos)} />;
}
