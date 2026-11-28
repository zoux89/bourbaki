import type { Metadata } from "next";
import type { ReactNode } from "react";
import PageShell from "@/components/layout/PageShell";
import ReachGame from "@/components/play/ReachGame";
import SubwayGame from "@/components/play/SubwayGame";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Arcade",
  description:
    "Two small games: outplay an optimal opponent on a graph, and ride a 3D model of the New York subway.",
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
            A token moves along the arrows. On a circle you choose where it
            goes; on a square your opponent does. Get it to the blue target.
          </p>
          <p>
            The opponent plays perfectly: it knows the set of vertices from
            which you can force a win, and steps out of it the moment you let
            it. Every graph is winnable from the start. Toggle the winning
            region to see what it sees.
          </p>
        </Game>

        <Game kicker="Shortest paths" title="Subway" game={<SubwayGame />}>
          <p>
            New York&apos;s subway as a 3D model: every trunk line runs on its
            own level and each station is a pillar joining them. Drag to turn
            it. Ride from one station to the other in as few stops as you can.
          </p>
          <p>
            Tap a highlighted station, or use the buttons, to ride one stop. The
            map is simplified to the main hubs and terminals, so a
            &quot;stop&quot; here skips the local stations in between.
          </p>
        </Game>
      </div>
    </PageShell>
  );
}
