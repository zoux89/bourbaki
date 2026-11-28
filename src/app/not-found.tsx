import type { Metadata } from "next";
import Link from "next/link";
import NotFoundTracker from "@/components/layout/NotFoundTracker";
import PageShell from "@/components/layout/PageShell";
import { navItems } from "@/lib/site";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <PageShell
      title="404"
      subtitle="This page does not exist."
      width="max-w-4xl"
    >
      <div className="border-2 border-border rounded-2xl shadow-nb overflow-hidden">
        <div className="bg-terminal p-5 font-mono text-sm text-terminal-text">
          <p>
            <span className="text-terminal-prompt">~</span> $ open{" "}
            <NotFoundTracker />
          </p>
          <p>open: no such page</p>
          <p className="mt-3">
            <span className="text-terminal-prompt">~</span> $ ls
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            <li>
              <Link href="/" className="underline hover:text-white">
                home/
              </Link>
            </li>
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="underline hover:text-white">
                  {item.href.slice(1)}/
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Link
        href="/"
        className="press mt-8 inline-flex items-center gap-2 bg-primary text-white border-2 border-border rounded-2xl px-4 py-2 font-bold shadow-nb"
      >
        Back to home
      </Link>
    </PageShell>
  );
}
