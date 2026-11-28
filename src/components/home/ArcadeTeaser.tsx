import Link from "next/link";
import { ArrowRight } from "lucide-react";

const games = [
  { name: "Reach", about: "Outplay an optimal opponent on a graph" },
  { name: "Subway", about: "Ride a 3D model of New York's subway" },
];

/** Pointer to the games on /play. */
export default function ArcadeTeaser() {
  return (
    <div className="w-full">
      <svg viewBox="0 0 200 64" className="w-full h-16" aria-hidden>
        <g className="stroke-muted/60" strokeWidth="1.25">
          <line x1="24" y1="32" x2="72" y2="14" />
          <line x1="24" y1="32" x2="72" y2="50" />
          <line x1="72" y1="14" x2="124" y2="32" />
          <line x1="72" y1="50" x2="124" y2="32" />
          <line x1="72" y1="14" x2="72" y2="50" />
          <line x1="124" y1="32" x2="176" y2="32" />
        </g>
        <circle
          cx="24"
          cy="32"
          r="8"
          className="fill-card stroke-foreground"
          strokeWidth="1.5"
        />
        <rect
          x="64"
          y="6"
          width="16"
          height="16"
          rx="3"
          className="fill-card stroke-foreground"
          strokeWidth="1.5"
        />
        <circle
          cx="72"
          cy="50"
          r="8"
          className="fill-card stroke-foreground"
          strokeWidth="1.5"
        />
        <rect
          x="116"
          y="24"
          width="16"
          height="16"
          rx="3"
          className="fill-card stroke-foreground"
          strokeWidth="1.5"
        />
        <circle cx="176" cy="32" r="8" className="fill-primary" />
        <circle cx="24" cy="32" r="3.5" className="fill-foreground" />
      </svg>
      <ul className="mt-3 divide-y divide-border text-sm">
        {games.map((game) => (
          <li key={game.name} className="py-2">
            <span className="font-medium">{game.name}</span>
            <span className="block text-xs text-muted">{game.about}</span>
          </li>
        ))}
      </ul>
      <Link
        href="/play"
        className="pill-strong mt-3 h-10 w-full inline-flex items-center justify-center gap-1.5 text-sm"
      >
        Play
        <ArrowRight className="w-4 h-4" aria-hidden />
      </Link>
    </div>
  );
}
