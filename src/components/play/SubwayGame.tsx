"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { mulberry32, newSeed } from "./random";
import {
  LINES,
  NEIGHBOURS,
  SEGMENTS,
  STATIONS,
  shortestPath,
  stationById,
} from "./subway";

/*
 * Ride a simplified New York subway drawn as a 3D model: every trunk line
 * runs on its own level, and stations are pillars joining the levels. Get
 * from one station to another in as few stops as a shortest path.
 *
 * The model is projected by hand onto a 2D canvas, so there is no 3D library.
 */

const MIN_TRIP = 5;
const LEVEL = 0.024;
const LAT0 = 40.73;
const LON0 = -73.93;
const SCALE = 8;
/** Manhattan is narrow: widen the map east–west so its lines come apart. */
const STRETCH = 1.6;

interface Point {
  x: number;
  y: number;
  z: number;
}

/** Ground position of each station: x east, z north. */
const GROUND = new Map(
  STATIONS.map((s) => [
    s.id,
    {
      x: (s.lon - LON0) * Math.cos((LAT0 * Math.PI) / 180) * SCALE * STRETCH,
      z: (s.lat - LAT0) * SCALE,
    },
  ]),
);

const levelOf = (line: number) => 0.03 + line * LEVEL;

/** Levels of the lines calling at each station, lowest first. */
const LEVELS = new Map(
  STATIONS.map((s) => [
    s.id,
    [
      ...new Set(
        SEGMENTS.filter((g) => g.a === s.id || g.b === s.id).map((g) => g.line),
      ),
    ].sort((a, b) => a - b),
  ]),
);

const topOf = (id: string) => levelOf(Math.max(...LEVELS.get(id)!));

const BOROUGHS = [
  { name: "MANHATTAN", lat: 40.79, lon: -74.0 },
  { name: "THE BRONX", lat: 40.85, lon: -73.89 },
  { name: "QUEENS", lat: 40.725, lon: -73.85 },
  { name: "BROOKLYN", lat: 40.64, lon: -73.94 },
];

interface Trip {
  from: string;
  to: string;
  best: string[];
}

function makeTrip(seed: number): Trip {
  const random = mulberry32(seed);
  const pick = () => STATIONS[Math.floor(random() * STATIONS.length)].id;
  for (let attempt = 0; attempt < 200; attempt++) {
    const from = pick();
    const to = pick();
    const best = shortestPath(from, to);
    if (best.length - 1 >= MIN_TRIP) return { from, to, best };
  }
  return {
    from: "coney",
    to: "flushing",
    best: shortestPath("coney", "flushing"),
  };
}

interface Scene {
  at: string;
  to: string;
  trail: string[];
  best: string[];
  arrived: boolean;
}

interface Camera {
  yaw: number;
  pitch: number;
  dist: number;
  target: Point;
  train: Point;
}

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value));

const FIRST_SEED = 12;

export default function SubwayGame() {
  const [seed, setSeed] = useState(FIRST_SEED);
  const trip = useMemo(() => makeTrip(seed), [seed]);
  const [trail, setTrail] = useState<string[]>(() => [
    makeTrip(FIRST_SEED).from,
  ]);
  const [tally, setTally] = useState({ trips: 0, perfect: 0 });

  const at = trail[trail.length - 1];
  const stops = trail.length - 1;
  const par = trip.best.length - 1;
  const arrived = at === trip.to;
  const options = useMemo(
    () =>
      [...(NEIGHBOURS.get(at) ?? [])]
        .map(([id, lines]) => ({ id, lines, name: stationById.get(id)!.name }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [at],
  );

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<Scene | null>(null);
  const cameraRef = useRef<Camera | null>(null);
  const wakeRef = useRef<() => void>(() => {});
  const pickRef = useRef<(id: string) => void>(() => {});

  const ride = (id: string) => {
    if (arrived || !NEIGHBOURS.get(at)?.has(id)) return;
    const next = [...trail, id];
    setTrail(next);
    if (id === trip.to)
      setTally((t) => ({
        trips: t.trips + 1,
        perfect: t.perfect + (next.length - 1 === par ? 1 : 0),
      }));
  };

  const start = (nextSeed: number) => {
    setSeed(nextSeed);
    setTrail([makeTrip(nextSeed).from]);
  };

  const zoom = (factor: number) => {
    const camera = cameraRef.current;
    if (!camera) return;
    camera.dist = clamp(camera.dist * factor, 0.5, 6);
    wakeRef.current();
  };

  // Hand the latest game state to the renderer and wake it.
  useEffect(() => {
    sceneRef.current = { at, to: trip.to, trail, best: trip.best, arrived };
    pickRef.current = ride;
    wakeRef.current();
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const origin = GROUND.get(sceneRef.current?.at ?? "timessq")!;
    const camera: Camera = {
      yaw: -0.3,
      pitch: 0.95,
      dist: 1.5,
      target: { x: origin.x, y: 0, z: origin.z },
      train: { x: origin.x, y: 0.1, z: origin.z },
    };
    cameraRef.current = camera;

    let frame = 0;
    let width = 0;
    let height = 0;
    let hits: { id: string; x: number; y: number }[] = [];

    const project = (x: number, y: number, z: number) => {
      const qx = x - camera.target.x;
      const qy = y - camera.target.y;
      const qz = z - camera.target.z;
      const cosY = Math.cos(camera.yaw);
      const sinY = Math.sin(camera.yaw);
      const x1 = qx * cosY - qz * sinY;
      const z1 = qx * sinY + qz * cosY;
      const cosP = Math.cos(camera.pitch);
      const sinP = Math.sin(camera.pitch);
      const depth = camera.dist + z1 * cosP - qy * sinP;
      const focal = Math.min(width, height) * 1.15;
      const scale = focal / Math.max(depth, 0.01);
      return {
        x: width / 2 + x1 * scale,
        y: height * 0.56 - (qy * cosP + z1 * sinP) * scale,
        depth,
        scale,
      };
    };

    const draw = () => {
      const scene = sceneRef.current;
      if (!scene || width === 0) return;
      const css = getComputedStyle(document.documentElement);
      const ink = css.getPropertyValue("--nb-border").trim();
      const card = css.getPropertyValue("--nb-bg-card").trim();
      const muted = css.getPropertyValue("--nb-text-muted").trim();
      const primary = css.getPropertyValue("--nb-primary").trim();
      const options = scene.arrived
        ? new Map<string, number[]>()
        : (NEIGHBOURS.get(scene.at) ?? new Map<string, number[]>());

      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const line3 = (
        a: Point,
        b: Point,
        color: string,
        thickness: number,
        dash: number[] = [],
      ) => {
        const p = project(a.x, a.y, a.z);
        const q = project(b.x, b.y, b.z);
        if (p.depth < 0.12 || q.depth < 0.12) return;
        ctx.setLineDash(dash);
        ctx.strokeStyle = color;
        ctx.lineWidth = thickness;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
        ctx.setLineDash([]);
      };

      // Ground grid.
      ctx.globalAlpha = 0.22;
      for (let i = -9; i <= 9; i++) {
        const t = i * 0.3;
        line3({ x: t, y: 0, z: -2.7 }, { x: t, y: 0, z: 2.7 }, muted, 1);
        line3({ x: -2.7, y: 0, z: t }, { x: 2.7, y: 0, z: t }, muted, 1);
      }
      ctx.globalAlpha = 1;

      ctx.font = "700 11px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = muted;
      ctx.globalAlpha = 0.7;
      for (const borough of BOROUGHS) {
        const p = project(
          (borough.lon - LON0) *
            Math.cos((LAT0 * Math.PI) / 180) *
            SCALE *
            STRETCH,
          0,
          (borough.lat - LAT0) * SCALE,
        );
        if (p.depth > 0.12) ctx.fillText(borough.name, p.x, p.y);
      }
      ctx.globalAlpha = 1;

      // The route ridden so far, and afterwards a shortest one, on the ground.
      const onGround = (ids: string[], color: string, dash: number[]) => {
        for (let i = 1; i < ids.length; i++) {
          const a = GROUND.get(ids[i - 1])!;
          const b = GROUND.get(ids[i])!;
          line3(
            { x: a.x, y: 0, z: a.z },
            { x: b.x, y: 0, z: b.z },
            color,
            4,
            dash,
          );
        }
      };
      if (scene.arrived && scene.trail.length > scene.best.length)
        onGround(scene.best, primary, [2, 8]);
      onGround(scene.trail, ink, []);

      // Tracks and stations, farthest first.
      type Drawable = { depth: number; paint: () => void };
      const drawables: Drawable[] = [];

      for (const segment of SEGMENTS) {
        const a = GROUND.get(segment.a)!;
        const b = GROUND.get(segment.b)!;
        const y = levelOf(segment.line);
        const middle = project((a.x + b.x) / 2, y, (a.z + b.z) / 2);
        drawables.push({
          depth: middle.depth,
          paint: () => {
            const thickness = clamp(middle.scale * 0.007, 1.5, 6);
            const from = { x: a.x, y, z: a.z };
            const to = { x: b.x, y, z: b.z };
            line3(from, to, ink, thickness + 2.5);
            line3(from, to, LINES[segment.line].color, thickness);
          },
        });
      }

      hits = [];
      const labels: { id: string; x: number; y: number }[] = [];
      for (const station of STATIONS) {
        const ground = GROUND.get(station.id)!;
        const top = topOf(station.id);
        const cap = project(ground.x, top, ground.z);
        if (cap.depth < 0.12) continue;
        const isOption = options.has(station.id);
        const isGoal = station.id === scene.to;
        const isHere = station.id === scene.at;
        if (isOption) hits.push({ id: station.id, x: cap.x, y: cap.y });
        if (isOption || isGoal || isHere)
          labels.push({ id: station.id, x: cap.x, y: cap.y });
        drawables.push({
          // Slightly nearer than its tracks, so the pillar sits on top of them.
          depth: cap.depth - 0.004,
          paint: () => {
            line3(
              { x: ground.x, y: 0, z: ground.z },
              { x: ground.x, y: top, z: ground.z },
              ink,
              clamp(cap.scale * 0.003, 1, 3),
            );
            const size = clamp(cap.scale * 0.009, 3, 7) + (isOption ? 3 : 0);
            ctx.fillStyle = isGoal ? primary : card;
            ctx.strokeStyle = isOption ? primary : ink;
            ctx.lineWidth = isOption ? 3 : 2;
            ctx.fillRect(cap.x - size, cap.y - size, size * 2, size * 2);
            ctx.strokeRect(cap.x - size, cap.y - size, size * 2, size * 2);
          },
        });
      }

      drawables.sort((a, b) => b.depth - a.depth);
      for (const drawable of drawables) drawable.paint();

      // The train.
      const train = project(camera.train.x, camera.train.y, camera.train.z);
      const half = clamp(train.scale * 0.012, 6, 11);
      ctx.fillStyle = ink;
      ctx.fillRect(train.x - half + 3, train.y - half + 3, half * 2, half * 2);
      ctx.fillStyle = "#fccc0a";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.5;
      ctx.fillRect(train.x - half, train.y - half, half * 2, half * 2);
      ctx.strokeRect(train.x - half, train.y - half, half * 2, half * 2);

      // Name tags: where you can go, where you are, where you are going.
      const order = (id: string) =>
        id === scene.at ? 2 : id === scene.to ? 1 : 0;
      labels.sort((a, b) => order(a.id) - order(b.id));
      ctx.textAlign = "left";
      for (const label of labels) {
        const isGoal = label.id === scene.to;
        const isHere = label.id === scene.at;
        const strong = isGoal || isHere;
        ctx.font = `${strong ? 700 : 600} ${strong ? 12 : 11}px ui-sans-serif, system-ui, sans-serif`;
        const text =
          (isGoal ? "★ " : "") +
          stationById.get(label.id)!.name +
          // Off the canvas: the tag sits at the edge and points the way.
          (label.x < 0 || label.x > width || label.y < 0 || label.y > height
            ? " →"
            : "");
        const w = ctx.measureText(text).width + 12;
        const h = strong ? 22 : 19;
        const x = clamp(label.x + 14, 4, width - w - 6);
        const y = clamp(label.y - h - 6, 4, height - h - 6);
        ctx.fillStyle = ink;
        ctx.fillRect(x + 2, y + 2, w, h);
        ctx.fillStyle = isGoal ? primary : card;
        ctx.fillRect(x, y, w, h);
        ctx.lineWidth = 2;
        ctx.strokeStyle = ink;
        ctx.strokeRect(x, y, w, h);
        ctx.fillStyle = isGoal ? "#ffffff" : ink;
        ctx.fillText(text, x + 6, y + h / 2 + 1);
      }
    };

    // Ease the train to its station and the camera to the train.
    const tick = () => {
      const scene = sceneRef.current;
      if (!scene) return;
      const goal = GROUND.get(scene.at)!;
      const goalY = topOf(scene.at) + 0.02;
      const k = reduced ? 1 : 0.14;
      const { train, target } = camera;
      train.x += (goal.x - train.x) * k;
      train.y += (goalY - train.y) * k;
      train.z += (goal.z - train.z) * k;
      target.x += (train.x - target.x) * k;
      target.z += (train.z - target.z) * k;
      draw();
      const settled =
        Math.hypot(goal.x - train.x, goal.z - train.z, goalY - train.y) <
          0.0008 && Math.hypot(train.x - target.x, train.z - target.z) < 0.0008;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    wakeRef.current = wake;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const themeObserver = new MutationObserver(draw);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const hitAt = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      let best: { id: string; d: number } | null = null;
      for (const hit of hits) {
        const d = Math.hypot(hit.x - x, hit.y - y);
        if (d < 24 && (!best || d < best.d)) best = { id: hit.id, d };
      }
      return best?.id ?? null;
    };

    let drag: { x: number; y: number; moved: number } | null = null;
    const onDown = (event: PointerEvent) => {
      drag = { x: event.clientX, y: event.clientY, moved: 0 };
      canvas.setPointerCapture(event.pointerId);
    };
    const onMove = (event: PointerEvent) => {
      if (!drag) {
        canvas.style.cursor = hitAt(event) ? "pointer" : "grab";
        return;
      }
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      drag.x = event.clientX;
      drag.y = event.clientY;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      camera.yaw += dx * 0.008;
      camera.pitch = clamp(camera.pitch + dy * 0.006, 0.3, 1.45);
      canvas.style.cursor = "grabbing";
      draw();
    };
    const onUp = (event: PointerEvent) => {
      const wasClick = drag !== null && drag.moved < 6;
      drag = null;
      canvas.style.cursor = "grab";
      if (!wasClick) return;
      const id = hitAt(event);
      if (id) pickRef.current(id);
    };
    const onCancel = () => {
      drag = null;
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onCancel);

    resize();
    wake();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onCancel);
      wakeRef.current = () => {};
    };
  }, []);

  const from = stationById.get(trip.from)!.name;
  const to = stationById.get(trip.to)!.name;

  return (
    <div>
      <p className="text-sm">
        <span className="text-muted">From</span>{" "}
        <span className="font-semibold">{from}</span>{" "}
        <span className="text-muted">to</span>{" "}
        <span className="font-semibold text-link">{to}</span>
      </p>

      <div className="relative mt-3 border-2 border-border bg-card">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`3D model of the subway. You are at ${stationById.get(at)!.name}, heading for ${to}.`}
          className="block w-full aspect-square sm:aspect-[4/3] cursor-grab touch-pan-y select-none"
        />
        <div className="absolute right-2 top-2 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => zoom(0.8)}
            aria-label="Zoom in"
            className="press w-8 h-8 bg-card border-2 border-border shadow-nb-sm flex items-center justify-center hover:bg-primary hover:text-white"
          >
            <Plus className="w-4 h-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => zoom(1.25)}
            aria-label="Zoom out"
            className="press w-8 h-8 bg-card border-2 border-border shadow-nb-sm flex items-center justify-center hover:bg-primary hover:text-white"
          >
            <Minus className="w-4 h-4" aria-hidden />
          </button>
        </div>
        <p className="absolute left-2 bottom-2 font-mono text-[10px] uppercase tracking-wide text-muted pointer-events-none">
          Drag to turn
        </p>
      </div>

      <p className="mt-3 min-h-[1.5rem] text-sm" aria-live="polite">
        {arrived ? (
          <span className="font-semibold">
            {stops === par
              ? `Arrived in ${stops} stops — that is a shortest route.`
              : `Arrived in ${stops} stops. ${par} was possible: the dotted route.`}
          </span>
        ) : (
          <>
            At{" "}
            <span className="font-semibold">{stationById.get(at)!.name}</span>.
            Ride to:
          </>
        )}
      </p>

      {!arrived && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {options.map((option) => (
            <li key={option.id}>
              <button
                type="button"
                onClick={() => ride(option.id)}
                className="pill-soft h-9 pl-2 pr-3 text-sm inline-flex items-center gap-2"
              >
                <span className="flex gap-0.5" aria-hidden>
                  {option.lines.map((line) => (
                    <span
                      key={line}
                      className="w-3.5 h-3.5 border border-border"
                      style={{ backgroundColor: LINES[line].color }}
                    />
                  ))}
                </span>
                {option.name}
                <span className="sr-only">
                  {" "}
                  on the {option.lines.map((l) => LINES[l].label).join(", ")}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => start(newSeed())}
          className="pill-strong h-9 px-4 text-sm"
        >
          New trip
        </button>
        <button
          type="button"
          onClick={() => setTrail([trip.from])}
          className="pill-soft h-9 px-4 text-sm"
        >
          Start over
        </button>
        <span className="ml-auto text-xs text-muted tabular-nums">
          stop {stops} · shortest {par} · {tally.perfect}/{tally.trips} perfect
        </span>
      </div>

      <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
        {LINES.map((line) => (
          <li key={line.id} className="flex items-center gap-1.5">
            <span
              className="w-3 h-3 border border-border"
              style={{ backgroundColor: line.color }}
              aria-hidden
            />
            {line.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
