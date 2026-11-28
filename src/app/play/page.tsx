import type { Metadata } from "next";
import type { ReactNode } from "react";
import PageShell from "@/components/layout/PageShell";
import ReachGame from "@/components/play/ReachGame";
import NycWalk from "@/components/play/NycWalk";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Arcade",
  description:
    "Two small games: outplay an optimal opponent on a graph, and walk and ride the subway around a 3D New York.",
  path: "/play",
});

function Game({
  kicker,
  title,
  children,
  game,
}: {
  kicker: string;
  title: string;
  children: ReactNode;
  game: ReactNode;
}) {
  return (
    <section className="grid gap-6 lg:grid-cols-[1fr_1.35fr] lg:gap-10 items-start bg-card border-3 border-border shadow-nb p-4 md:p-6">
      <div className="min-w-0 p-2 md:p-4">
        <p className="text-xs text-muted">{kicker}</p>
        <h2 className="mt-2 text-2xl md:text-3xl font-semibold tracking-tight">
          {title}
        </h2>
        <div className="mt-3 space-y-3 text-muted leading-relaxed">
          {children}
        </div>
      </div>
      <div className="min-w-0 bg-background border-2 border-border p-4 md:p-5">
        {game}
      </div>
    </section>
  );
}

export default function PlayPage() {
  return (
    <PageShell
      title="Arcade"
      subtitle="You found the back room. Two games on graphs: one abstract, one under New York."
    >
      <div className="space-y-5">
        <Game kicker="Games on graphs" title="Reach" game={<ReachGame />}>
          <p>
            Games on graphs… read{" "}
            <a
              href="https://arxiv.org/abs/2305.10546"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-link underline underline-offset-2"
            >
              the book from Fijalkow
            </a>{" "}
            to get an idea! But also just play it, either way it&apos;s fun.
          </p>
          <p className="text-sm">
            Circles are yours, squares are the opponent&apos;s. Get the token to
            the blue target.
          </p>
        </Game>

        <section className="bg-card border-3 border-border shadow-nb p-4 md:p-6">
          <div className="p-2 md:px-4 md:pt-4 max-w-3xl">
            <p className="text-xs text-muted">New York, on foot</p>
            <h2 className="mt-2 text-2xl md:text-3xl font-semibold tracking-tight">
              Subway
            </h2>
            <p className="mt-3 text-muted leading-relaxed">
              Just virtually flâneur around the city… bleep bloop walk walk walk
              yayyy.
            </p>
          </div>
          <div className="mt-4 bg-background border-2 border-border p-3 md:p-4">
            <NycWalk />
          </div>
        </section>
      </div>
    </PageShell>
  );
}
