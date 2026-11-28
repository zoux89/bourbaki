"use client";

import { useEffect, useMemo, useState } from "react";
import { mulberry32, newSeed } from "./random";

/*
 * A reachability game on a directed graph. A token moves along edges; the
 * owner of the current vertex picks the edge. You (circles) want to reach
 * the target; the opponent (squares) wants to keep you away forever.
 *
 * The opponent is optimal: it computes your winning region, the attractor of
 * the target, and leaves it whenever it can.
 */

const COLS = 3;
const ROWS = 3;
const MAX_MOVES = 24;
const W = 460;
const H = 250;

interface Node {
  x: number;
  y: number;
  mine: boolean;
}

interface Arena {
  nodes: Node[];
  edges: [number, number][];
  start: number;
  target: number;
  /** Vertices from which you can force a visit to the target. */
  winning: boolean[];
}

const successors = (arena: Pick<Arena, "edges">, v: number) =>
  arena.edges.filter(([from]) => from === v).map(([, to]) => to);

/** Attractor of the target for the circle player, by backward induction. */
function attractor(
  nodes: Node[],
  edges: [number, number][],
  target: number,
): boolean[] {
  const inside = nodes.map((_, i) => i === target);
  let changed = true;
  while (changed) {
    changed = false;
    nodes.forEach((node, v) => {
      if (inside[v]) return;
      const next = edges.filter(([from]) => from === v).map(([, to]) => to);
      if (next.length === 0) return;
      const pulled = node.mine
        ? next.some((u) => inside[u])
        : next.every((u) => inside[u]);
      if (pulled) {
        inside[v] = true;
        changed = true;
      }
    });
  }
  return inside;
}

function generate(seed: number): Arena {
  const random = mulberry32(seed);
  for (let attempt = 0; ; attempt++) {
    const nodes: Node[] = [{ x: 40, y: H / 2, mine: true }];
    for (let c = 0; c < COLS; c++) {
      for (let r = 0; r < ROWS; r++) {
        nodes.push({
          x: 135 + c * 95,
          y: 45 + r * 80,
          mine: random() < 0.5,
        });
      }
    }
    const target = nodes.length;
    nodes.push({ x: W - 40, y: H / 2, mine: true });
    const at = (c: number, r: number) => 1 + c * ROWS + r;

    const edges: [number, number][] = [];
    const add = (from: number, to: number) => {
      if (from === to) return;
      if (
        edges.some(
          ([a, b]) => (a === from && b === to) || (a === to && b === from),
        )
      )
        return;
      edges.push([from, to]);
    };

    add(0, at(0, 0));
    add(0, at(0, 2));
    if (random() < 0.5) add(0, at(0, 1));
    for (let c = 0; c < COLS; c++) {
      for (let r = 0; r < ROWS; r++) {
        const v = at(c, r);
        const dr = random() < 0.5 ? -1 : 1;
        const r2 = Math.min(
          ROWS - 1,
          Math.max(0, r + (random() < 0.6 ? 0 : dr)),
        );
        if (c < COLS - 1) add(v, at(c + 1, r2));
        else if (random() < 0.55) add(v, target);
        // A vertical edge, and sometimes one going back, to create cycles.
        if (random() < 0.55) add(v, at(c, r === ROWS - 1 ? r - 1 : r + 1));
        if (c > 0 && random() < 0.45)
          add(v, at(c - 1, Math.floor(random() * ROWS)));
        if (!edges.some(([from]) => from === v))
          add(v, at(Math.max(0, c - 1), (r + 1) % ROWS));
      }
    }

    const winning = attractor(nodes, edges, target);
    // Keep arenas that are winnable but where a careless move loses.
    const hasTrap = nodes.some(
      (node, v) =>
        node.mine &&
        winning[v] &&
        v !== target &&
        edges.some(([from, to]) => from === v && !winning[to]),
    );
    const opponentMatters = nodes.some((node, v) => !node.mine && winning[v]);
    if ((winning[0] && hasTrap && opponentMatters) || attempt > 300)
      return { nodes, edges, start: 0, target, winning };
  }
}

type Status = "playing" | "won" | "lost";

export default function ReachGame() {
  const [seed, setSeed] = useState(7);
  const arena = useMemo(() => generate(seed), [seed]);
  const [token, setToken] = useState(arena.start);
  const [moves, setMoves] = useState(0);
  const [showRegion, setShowRegion] = useState(false);
  const [score, setScore] = useState({ won: 0, lost: 0 });

  const status: Status =
    token === arena.target ? "won" : moves >= MAX_MOVES ? "lost" : "playing";
  const myTurn = status === "playing" && arena.nodes[token].mine;
  const options = status === "playing" ? successors(arena, token) : [];

  const finish = (next: number, count: number) => {
    if (next === arena.target) setScore((s) => ({ ...s, won: s.won + 1 }));
    else if (count >= MAX_MOVES) setScore((s) => ({ ...s, lost: s.lost + 1 }));
  };

  const moveTo = (next: number) => {
    setToken(next);
    setMoves(moves + 1);
    finish(next, moves + 1);
  };

  // The opponent replies after a beat: out of your winning region if it can.
  useEffect(() => {
    if (status !== "playing" || arena.nodes[token].mine) return;
    const timer = setTimeout(() => {
      const next = successors(arena, token);
      const escapes = next.filter((u) => !arena.winning[u]);
      const pool = escapes.length > 0 ? escapes : next;
      moveTo(pool[Math.floor(Math.random() * pool.length)]);
    }, 650);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, status, arena]);

  const restart = (nextSeed: number) => {
    const next = nextSeed === seed ? arena : generate(nextSeed);
    setSeed(nextSeed);
    setToken(next.start);
    setMoves(0);
  };

  const message =
    status === "won"
      ? "You reached the target."
      : status === "lost"
        ? "The opponent can keep this up forever. You lose."
        : myTurn
          ? arena.winning[token]
            ? "Your move: pick a highlighted vertex."
            : "Your move. (You have left your winning region…)"
          : "Opponent is thinking…";

  return (
    <div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto select-none"
        role="group"
        aria-label="Game graph"
      >
        <defs>
          <marker
            id="reach-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L10 5 L0 10 z" fill="context-stroke" />
          </marker>
        </defs>

        {arena.edges.map(([from, to]) => {
          const a = arena.nodes[from];
          const b = arena.nodes[to];
          const length = Math.hypot(b.x - a.x, b.y - a.y);
          const ux = (b.x - a.x) / length;
          const uy = (b.y - a.y) / length;
          const live = from === token && status === "playing";
          return (
            <line
              key={`${from}-${to}`}
              x1={a.x + ux * 18}
              y1={a.y + uy * 18}
              x2={b.x - ux * 20}
              y2={b.y - uy * 20}
              markerEnd="url(#reach-arrow)"
              strokeWidth={live ? 2 : 1.25}
              className={`transition-colors ${live ? "stroke-foreground" : "stroke-muted/50"}`}
            />
          );
        })}

        {arena.nodes.map((node, v) => {
          const isTarget = v === arena.target;
          const clickable = myTurn && options.includes(v);
          const shade = showRegion && arena.winning[v] && !isTarget;
          const shapeClass = `transition-colors ${
            isTarget
              ? "fill-primary stroke-primary"
              : shade
                ? "fill-primary/20 stroke-primary"
                : "fill-card stroke-foreground"
          }`;
          const label = isTarget
            ? "Target"
            : `${node.mine ? "Your" : "Opponent"} vertex ${v}`;
          return (
            <g
              key={v}
              role={clickable ? "button" : undefined}
              tabIndex={clickable ? 0 : undefined}
              aria-label={clickable ? `Move to ${label}` : undefined}
              onClick={clickable ? () => moveTo(v) : undefined}
              onKeyDown={
                clickable
                  ? (event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        moveTo(v);
                      }
                    }
                  : undefined
              }
              className={
                clickable ? "cursor-pointer outline-none group/node" : ""
              }
            >
              {clickable && (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="22"
                  className="fill-primary/15 animate-pulse group-hover/node:fill-primary/35 group-focus-visible/node:fill-primary/35"
                />
              )}
              {node.mine ? (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="14"
                  strokeWidth="1.75"
                  className={shapeClass}
                />
              ) : (
                <rect
                  x={node.x - 13}
                  y={node.y - 13}
                  width="26"
                  height="26"
                  rx="5"
                  strokeWidth="1.75"
                  className={shapeClass}
                />
              )}
              {isTarget && (
                <path
                  d={`M${node.x - 5} ${node.y} l4 4 l7 -8`}
                  fill="none"
                  stroke="#fff"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </g>
          );
        })}

        <circle
          r="6"
          className="fill-foreground pointer-events-none transition-transform duration-500 ease-out"
          style={{
            transform: `translate(${arena.nodes[token].x}px, ${arena.nodes[token].y}px)`,
          }}
        />
      </svg>

      <p className="mt-2 min-h-[1.5rem] text-sm" aria-live="polite">
        <span
          className={
            status === "won"
              ? "text-success font-medium"
              : status === "lost"
                ? "text-red-500 font-medium"
                : "text-foreground"
          }
        >
          {message}
        </span>
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => restart(newSeed())}
          className="pill-strong h-9 px-4 text-sm"
        >
          New graph
        </button>
        <button
          type="button"
          onClick={() => restart(seed)}
          className="pill-soft h-9 px-4 text-sm"
        >
          Retry
        </button>
        <button
          type="button"
          onClick={() => setShowRegion((value) => !value)}
          aria-pressed={showRegion}
          className={`h-9 px-4 text-sm ${showRegion ? "pill-strong" : "pill-soft"}`}
        >
          Winning region
        </button>
        <span className="ml-auto text-xs text-muted tabular-nums">
          {moves}/{MAX_MOVES} moves · {score.won} won · {score.lost} lost
        </span>
      </div>

      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span>● token</span>
        <span>○ you choose</span>
        <span>□ opponent chooses</span>
      </p>
    </div>
  );
}
