import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import PageShell from "@/components/layout/PageShell";
import ReadingsExplorer from "@/components/readings/ReadingsExplorer";
import { readings } from "@/content/readings";

export const metadata: Metadata = pageMetadata({
  title: "Reading List",
  description: "Papers, blog posts, articles and books worth the time.",
  path: "/readings",
});

export default function ReadingsPage() {
  return (
    <PageShell title="Reading List" subtitle="Papers, blogs, articles & books">
      <ReadingsExplorer readings={readings} />
    </PageShell>
  );
}
