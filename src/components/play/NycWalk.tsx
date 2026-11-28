"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Navigation,
  TrainFront,
} from "lucide-react";
import type * as Three from "three";
import {
  CELL,
  LANDMARKS,
  LOT,
  PARK,
  STATION_SPOT,
  blocked,
  exitOf,
  buildingAt,
  cellOf,
  nearestStation,
} from "./city";
import { mulberry32, newSeed } from "./random";
import {
  LINES,
  NEIGHBOURS,
  STATIONS,
  shortestPath,
  stationById,
} from "./subway";

/*
 * Walk a small figure around a stylised 3D New York and ride the subway
 * between stations to reach a destination.
 */

const VIEW_CELLS = 10;
const WALK_SPEED = 26;
const TURN_SPEED = 2.4;
const BOARD_RANGE = 52;
const ARRIVE_RANGE = 52;
const LINE_INDEX = new Map(
  STATIONS.map((s) => [
    s.id,
    [...new Set([...(NEIGHBOURS.get(s.id)?.values() ?? [])].flat())].sort(
      (a, b) => a - b,
    ),
  ]),
);

type Control = "forward" | "back" | "left" | "right";

const KEYS: Record<string, Control> = {
  w: "forward",
  arrowup: "forward",
  s: "back",
  arrowdown: "back",
  a: "left",
  arrowleft: "left",
  d: "right",
  arrowright: "right",
};

function pickJob(seed: number, from?: string) {
  const random = mulberry32(seed);
  const pick = () => STATIONS[Math.floor(random() * STATIONS.length)].id;
  for (let attempt = 0; attempt < 300; attempt++) {
    const start = from ?? pick();
    const to = pick();
    if (shortestPath(start, to).length - 1 >= 4) return { start, to };
  }
  return { start: from ?? "timessq", to: "coney" };
}

const FIRST = pickJob(21);

interface Live {
  to: string;
  menuOpen: boolean;
}

interface Api {
  ride: (id: string) => void;
}

/** A touch button that reports while it is held down. */
function Pad({
  label,
  onHold,
  children,
}: {
  label: string;
  onHold: (held: boolean) => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={() => onHold(true)}
      onPointerUp={() => onHold(false)}
      onPointerLeave={() => onHold(false)}
      onPointerCancel={() => onHold(false)}
      className="w-11 h-11 bg-card border-2 border-border shadow-nb-sm flex items-center justify-center active:bg-primary active:text-white touch-none select-none"
    >
      {children}
    </button>
  );
}

export default function NycWalk() {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const arrowRef = useRef<HTMLSpanElement>(null);
  const controlsRef = useRef<Record<Control, boolean>>({
    forward: false,
    back: false,
    left: false,
    right: false,
  });
  const liveRef = useRef<Live>({ to: FIRST.to, menuOpen: false });
  const apiRef = useRef<Api | null>(null);

  const [status, setStatus] = useState<"loading" | "ready" | "unsupported">(
    "loading",
  );
  const [to, setTo] = useState(FIRST.to);
  const [near, setNear] = useState<string | null>(FIRST.start);
  const [distance, setDistance] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [rides, setRides] = useState(0);
  const [arrived, setArrived] = useState(false);
  const [done, setDone] = useState(0);

  useEffect(() => {
    liveRef.current = { to, menuOpen };
  });

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    let disposed = false;
    let cleanup = () => {};

    void import("three").then((THREE) => {
      if (disposed) return;
      let renderer: Three.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
      } catch {
        setStatus("unsupported");
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(58, 4 / 3, 1, 1400);
      const fog = new THREE.Fog(0xffffff, 240, 620);
      scene.fog = fog;
      const sun = new THREE.DirectionalLight(0xffffff, 1.6);
      sun.position.set(-0.6, 1, 0.45);
      const ambient = new THREE.HemisphereLight(0xffffff, 0x888888, 1.5);
      scene.add(sun, ambient);

      // --- ground, park -------------------------------------------------
      const groundMaterial = new THREE.MeshLambertMaterial();
      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        groundMaterial,
      );
      ground.rotation.x = -Math.PI / 2;
      ground.scale.set(4000, 4000, 1);
      scene.add(ground);

      const park = new THREE.Mesh(
        new THREE.PlaneGeometry(PARK.x1 - PARK.x0, PARK.z1 - PARK.z0),
        new THREE.MeshLambertMaterial({ color: 0x3fa34d }),
      );
      park.rotation.x = -Math.PI / 2;
      park.position.set((PARK.x0 + PARK.x1) / 2, 0.2, (PARK.z0 + PARK.z1) / 2);
      scene.add(park);

      // --- buildings: one instanced box, plus an inverted hull as outline
      const box = new THREE.BoxGeometry(1, 1, 1);
      const capacity = (VIEW_CELLS * 2 + 1) ** 2;
      const bodyMaterial = new THREE.MeshLambertMaterial();
      const bodies = new THREE.InstancedMesh(box, bodyMaterial, capacity);
      const hullMaterial = new THREE.MeshBasicMaterial({
        side: THREE.BackSide,
      });
      const hulls = new THREE.InstancedMesh(box, hullMaterial, capacity);
      bodies.frustumCulled = false;
      hulls.frustumCulled = false;
      scene.add(bodies, hulls);

      let palette: Three.Color[] = [];
      const colour = new THREE.Color();
      const matrix = new THREE.Matrix4();
      const position = new THREE.Vector3();
      const scale = new THREE.Vector3();
      const noTurn = new THREE.Quaternion();
      let builtAt = { cx: Infinity, cz: Infinity };

      const rebuild = (cx: number, cz: number) => {
        builtAt = { cx, cz };
        let count = 0;
        for (let dx = -VIEW_CELLS; dx <= VIEW_CELLS; dx++) {
          for (let dz = -VIEW_CELLS; dz <= VIEW_CELLS; dz++) {
            const building = buildingAt(cx + dx, cz + dz);
            if (!building) continue;
            const width = building.landmark ? LOT * 0.8 : LOT;
            position.set(building.x, building.height / 2, building.z);
            scale.set(width, building.height, width);
            bodies.setMatrixAt(count, matrix.compose(position, noTurn, scale));
            scale.set(width + 0.7, building.height + 0.7, width + 0.7);
            hulls.setMatrixAt(count, matrix.compose(position, noTurn, scale));
            bodies.setColorAt(
              count,
              building.landmark
                ? colour.set(0x0066ff)
                : palette[Math.floor(building.tint * palette.length)],
            );
            count++;
          }
        }
        bodies.count = count;
        hulls.count = count;
        bodies.instanceMatrix.needsUpdate = true;
        hulls.instanceMatrix.needsUpdate = true;
        if (bodies.instanceColor) bodies.instanceColor.needsUpdate = true;
      };

      // --- stations: a pole of line colours and a name tag ---------------
      const disposables: { dispose: () => void }[] = [box];
      const tags = new Map<string, Three.Sprite>();
      const poleMaterial = new THREE.MeshBasicMaterial({ color: 0x0a0a0a });
      const slabMaterial = new THREE.MeshLambertMaterial({ color: 0x0066ff });
      const lineMaterials = LINES.map(
        (line) => new THREE.MeshLambertMaterial({ color: line.color }),
      );

      const makeTag = (
        text: string,
        goal: boolean,
        ink: string,
        card: string,
      ) => {
        const tagCanvas = document.createElement("canvas");
        tagCanvas.width = 512;
        tagCanvas.height = 96;
        const ctx = tagCanvas.getContext("2d")!;
        ctx.font = "700 40px ui-sans-serif, system-ui, sans-serif";
        const label = goal ? `★ ${text}` : text;
        const w = Math.min(500, ctx.measureText(label).width + 44);
        const x = (512 - w) / 2;
        ctx.fillStyle = ink;
        ctx.fillRect(x + 6, 14, w, 76);
        ctx.fillStyle = goal ? "#0066ff" : card;
        ctx.fillRect(x, 8, w - 6, 76);
        ctx.lineWidth = 6;
        ctx.strokeStyle = ink;
        ctx.strokeRect(x, 8, w - 6, 76);
        ctx.fillStyle = goal ? "#ffffff" : ink;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, 256 - 3, 48, 470);
        const texture = new THREE.CanvasTexture(tagCanvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        return texture;
      };

      for (const station of STATIONS) {
        const spot = STATION_SPOT.get(station.id)!;
        const group = new THREE.Group();
        group.position.set(spot.x, 0, spot.z);
        const pole = new THREE.Mesh(box, poleMaterial);
        pole.scale.set(1.2, 22, 1.2);
        pole.position.y = 11;
        group.add(pole);
        (LINE_INDEX.get(station.id) ?? []).forEach((line, i) => {
          const cube = new THREE.Mesh(box, lineMaterials[line]);
          cube.scale.set(4.4, 3, 4.4);
          cube.position.y = 12 + i * 3.4;
          group.add(cube);
        });
        const slab = new THREE.Mesh(box, slabMaterial);
        slab.scale.set(12, 0.5, 12);
        slab.position.y = 0.25;
        group.add(slab);
        const tag = new THREE.Sprite(
          new THREE.SpriteMaterial({ transparent: true }),
        );
        tag.scale.set(64, 12, 1);
        tag.position.y = 40;
        group.add(tag);
        tags.set(station.id, tag);
        scene.add(group);
      }

      // A beam over the destination, visible through the haze.
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(5, 5, 900, 12, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0x0066ff,
          transparent: true,
          opacity: 0.45,
          fog: false,
          depthWrite: false,
        }),
      );
      scene.add(beam);

      // --- the walker ----------------------------------------------------
      const walker = new THREE.Group();
      const part = (
        color: number,
        w: number,
        h: number,
        d: number,
        x: number,
        y: number,
      ) => {
        const pivot = new THREE.Group();
        pivot.position.set(x, y, 0);
        const mesh = new THREE.Mesh(
          box,
          new THREE.MeshLambertMaterial({ color }),
        );
        mesh.scale.set(w, h, d);
        mesh.position.y = -h / 2;
        pivot.add(mesh);
        walker.add(pivot);
        return pivot;
      };
      const legL = part(0x1f3fbf, 1.3, 3.4, 1.4, -0.75, 3.4);
      const legR = part(0x1f3fbf, 1.3, 3.4, 1.4, 0.75, 3.4);
      part(0xfccc0a, 3.2, 3.6, 1.8, 0, 7); // jacket
      const armL = part(0xfccc0a, 1, 3.2, 1.2, -2.15, 6.9);
      const armR = part(0xfccc0a, 1, 3.2, 1.2, 2.15, 6.9);
      part(0xf1c9a5, 2, 2, 2, 0, 9.2); // head
      part(0xff6a00, 2.3, 1.1, 2.3, 0, 9.9); // beanie
      part(0xd95300, 2.5, 0.45, 2.5, 0, 9.05); // its folded cuff
      part(0xff6a00, 0.7, 0.6, 0.7, 0, 10.45); // pom-pom
      scene.add(walker);

      // One facade stretched over every building: walls and a grid of windows.
      const makeFacade = (dark: boolean) => {
        const facade = document.createElement("canvas");
        facade.width = 128;
        facade.height = 256;
        const ctx = facade.getContext("2d")!;
        ctx.fillStyle = dark ? "#1c1c1c" : "#ffffff";
        ctx.fillRect(0, 0, 128, 256);
        const lit = mulberry32(5);
        for (let row = 0; row < 12; row++) {
          for (let col = 0; col < 6; col++) {
            const on = lit() < 0.35;
            ctx.fillStyle = dark
              ? on
                ? "#fccc0a"
                : "#333333"
              : on
                ? "#0a0a0a"
                : "#8a8f98";
            ctx.fillRect(8 + col * 20, 8 + row * 20.5, 12, 13);
          }
        }
        const texture = new THREE.CanvasTexture(facade);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.magFilter = THREE.NearestFilter;
        return texture;
      };

      // --- theme ---------------------------------------------------------
      let currentGoal = "";
      const paintTags = () => {
        const css = getComputedStyle(document.documentElement);
        const ink = css.getPropertyValue("--nb-border").trim();
        const card = css.getPropertyValue("--nb-bg-card").trim();
        currentGoal = liveRef.current.to;
        for (const [id, tag] of tags) {
          tag.material.map?.dispose();
          tag.material.map = makeTag(
            stationById.get(id)!.name,
            id === currentGoal,
            ink,
            card,
          );
          tag.material.needsUpdate = true;
        }
        const goal = STATION_SPOT.get(currentGoal)!;
        beam.position.set(goal.x, 450, goal.z);
      };
      const applyTheme = () => {
        const dark =
          document.documentElement.getAttribute("data-theme") === "dark";
        const sky = dark ? 0x0a0a0a : 0xf5f5f5;
        scene.background = new THREE.Color(sky);
        fog.color.set(sky);
        groundMaterial.color.set(dark ? 0x1c1c1c : 0xd9d9d9);
        hullMaterial.color.set(dark ? 0xffffff : 0x0a0a0a);
        poleMaterial.color.set(dark ? 0xffffff : 0x0a0a0a);
        palette = (
          dark
            ? [
                0xffffff, 0xdddddd, 0xffffff, 0xbbbbbb, 0xffffff, 0xdddddd,
                0xffffff, 0xbbbbbb, 0xffffff, 0x4d94ff,
              ]
            : [
                0xffffff, 0xf2f2f2, 0xffffff, 0xdcdcdc, 0xffffff, 0xf2f2f2,
                0xffffff, 0xdcdcdc, 0xffffff, 0x4d94ff,
              ]
        ).map((hex) => new THREE.Color(hex));
        bodyMaterial.map?.dispose();
        bodyMaterial.map = makeFacade(dark);
        bodyMaterial.needsUpdate = true;
        paintTags();
        if (Number.isFinite(builtAt.cx)) rebuild(builtAt.cx, builtAt.cz);
      };
      applyTheme();
      const themeObserver = new MutationObserver(applyTheme);
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"],
      });

      // --- state -----------------------------------------------------------
      const start = exitOf(FIRST.start);
      const me = { x: start.x, z: start.z, heading: 0, stride: 0 };
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const eye = new THREE.Vector3(me.x, 16, me.z + 22);
      const look = new THREE.Vector3();
      let shownNear: string | null = null;
      let shownDistance = -1;
      let shownArrived = false;

      apiRef.current = {
        ride: (id) => {
          if (!STATION_SPOT.has(id)) return;
          const spot = exitOf(id);
          me.x = spot.x;
          me.z = spot.z;
          eye.set(me.x, 16, me.z);
        },
      };

      const resize = () => {
        const rect = canvas.getBoundingClientRect();
        if (rect.width === 0) return;
        renderer.setSize(rect.width, rect.height, false);
        camera.aspect = rect.width / rect.height;
        camera.updateProjectionMatrix();
      };
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(canvas);
      resize();

      let visible = true;
      const viewObserver = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
      });
      viewObserver.observe(canvas);

      // Drag to turn.
      let dragX: number | null = null;
      const onDown = (event: PointerEvent) => {
        dragX = event.clientX;
        host.focus({ preventScroll: true });
      };
      const onMove = (event: PointerEvent) => {
        if (dragX === null) return;
        me.heading -= (event.clientX - dragX) * 0.006;
        dragX = event.clientX;
      };
      const onUp = () => {
        dragX = null;
      };
      canvas.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);

      let last = performance.now();
      let frame = 0;
      const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        if (!visible || document.hidden) return;

        const controls = controlsRef.current;
        const live = liveRef.current;
        const frozen = live.menuOpen;
        if (!frozen) {
          me.heading +=
            ((controls.left ? 1 : 0) - (controls.right ? 1 : 0)) *
            TURN_SPEED *
            dt;
        }
        const drive = frozen
          ? 0
          : (controls.forward ? 1 : 0) - (controls.back ? 0.6 : 0);
        const fx = -Math.sin(me.heading);
        const fz = -Math.cos(me.heading);
        if (drive !== 0) {
          const step = drive * WALK_SPEED * dt;
          if (!blocked(me.x + fx * step, me.z)) me.x += fx * step;
          if (!blocked(me.x, me.z + fz * step)) me.z += fz * step;
          me.stride += Math.abs(step) * 0.42;
        }

        // Walk cycle.
        const swing = drive !== 0 && !reduced ? Math.sin(me.stride) * 0.75 : 0;
        legL.rotation.x = swing;
        legR.rotation.x = -swing;
        armL.rotation.x = -swing * 0.8;
        armR.rotation.x = swing * 0.8;
        walker.position.set(me.x, 0, me.z);
        walker.rotation.y = me.heading;

        // Camera trails behind and above.
        const ease = reduced ? 1 : 1 - Math.exp(-dt * 6);
        // Pull the camera in until it is out of any building behind the walker.
        let trail = 20;
        while (trail > 3 && blocked(me.x - fx * trail, me.z - fz * trail, 3))
          trail -= 2;
        eye.x += (me.x - fx * trail - eye.x) * ease;
        eye.z += (me.z - fz * trail - eye.z) * ease;
        if (blocked(eye.x, eye.z, 1.5)) {
          eye.x = me.x - fx * trail;
          eye.z = me.z - fz * trail;
        }
        camera.position.set(eye.x, 10 + trail * 0.45, eye.z);
        look.set(me.x + fx * 12, 8, me.z + fz * 12);
        camera.lookAt(look);
        ground.position.set(me.x, 0, me.z);

        const cx = cellOf(me.x);
        const cz = cellOf(me.z);
        if (Math.abs(cx - builtAt.cx) > 1 || Math.abs(cz - builtAt.cz) > 1)
          rebuild(cx, cz);
        if (live.to !== currentGoal) paintTags();

        // Heads-up display.
        const nearest = nearestStation(me.x, me.z);
        const nearId = nearest.distance < BOARD_RANGE ? nearest.id : null;
        if (nearId !== shownNear) {
          shownNear = nearId;
          setNear(nearId);
        }
        const goal = STATION_SPOT.get(live.to)!;
        const gx = goal.x - me.x;
        const gz = goal.z - me.z;
        const metres = Math.round(Math.hypot(gx, gz) / 10) * 10;
        if (metres !== shownDistance) {
          shownDistance = metres;
          setDistance(metres);
        }
        const here = Math.hypot(gx, gz) < ARRIVE_RANGE;
        if (here !== shownArrived) {
          shownArrived = here;
          if (here) setArrived(true);
        }
        if (arrowRef.current) {
          const bearing = Math.atan2(
            gx * Math.cos(me.heading) - gz * Math.sin(me.heading),
            gx * fx + gz * fz,
          );
          arrowRef.current.style.transform = `rotate(${bearing}rad)`;
        }

        renderer.render(scene, camera);
      };
      frame = requestAnimationFrame(tick);
      setStatus("ready");

      cleanup = () => {
        cancelAnimationFrame(frame);
        themeObserver.disconnect();
        resizeObserver.disconnect();
        viewObserver.disconnect();
        canvas.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        apiRef.current = null;
        for (const tag of tags.values()) {
          tag.material.map?.dispose();
          tag.material.dispose();
        }
        for (const item of disposables) item.dispose();
        scene.traverse((object) => {
          const mesh = object as Three.Mesh;
          if (mesh.isMesh) {
            mesh.geometry.dispose();
            for (const material of [mesh.material].flat()) material.dispose();
          }
        });
        renderer.dispose();
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  const setControl = (control: Control, value: boolean) => {
    controlsRef.current[control] = value;
  };

  const onKey = (event: React.KeyboardEvent, value: boolean) => {
    const key = event.key.toLowerCase();
    const control = KEYS[key];
    if (control) {
      event.preventDefault();
      setControl(control, value);
    } else if (value && key === "e" && near && !arrived) {
      setMenuOpen((open) => !open);
    } else if (value && key === "escape") {
      setMenuOpen(false);
    }
  };

  const ride = (id: string) => {
    apiRef.current?.ride(id);
    setRides((count) => count + 1);
    setMenuOpen(false);
    hostRef.current?.focus({ preventScroll: true });
  };

  const nextJob = () => {
    const from = near ?? to;
    setTo(pickJob(newSeed(), from).to);
    setArrived(false);
    setRides(0);
    setDone((count) => count + 1);
    hostRef.current?.focus({ preventScroll: true });
  };

  const options = near
    ? [...(NEIGHBOURS.get(near) ?? [])]
        .map(([id, lines]) => ({ id, lines, name: stationById.get(id)!.name }))
        .sort((a, b) => a.name.localeCompare(b.name))
    : [];
  return (
    <div>
      <div
        ref={hostRef}
        tabIndex={0}
        role="application"
        aria-label="Walk around a 3D model of New York. Arrow keys or W A S D to move, E to take the subway at a station."
        onKeyDown={(event) => onKey(event, true)}
        onKeyUp={(event) => onKey(event, false)}
        onBlur={() => {
          for (const control of Object.keys(controlsRef.current) as Control[])
            setControl(control, false);
        }}
        className="relative border-2 border-border bg-card overflow-hidden outline-none focus-visible:ring-4 focus-visible:ring-primary"
      >
        <canvas
          ref={canvasRef}
          className="block w-full aspect-[4/5] sm:aspect-[16/9] cursor-grab active:cursor-grabbing touch-none"
        />

        {status !== "ready" && (
          <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-muted">
            {status === "loading"
              ? "Building the city…"
              : "This needs WebGL, which your browser has switched off."}
          </p>
        )}

        {status === "ready" && (
          <>
            {/* Destination */}
            <div className="absolute left-2 top-2 right-2 flex items-start justify-between gap-2 pointer-events-none">
              <p className="bg-card border-2 border-border shadow-nb-sm px-3 py-1.5 text-sm">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wide text-muted">
                  Get to
                </span>
                <span className="block font-bold leading-tight">
                  ★ {stationById.get(to)!.name}
                </span>
              </p>
              <p className="bg-card border-2 border-border shadow-nb-sm px-2.5 py-1.5 flex items-center gap-2 font-mono text-sm font-bold tabular-nums">
                <span ref={arrowRef} className="inline-flex text-primary">
                  <Navigation className="w-4 h-4 -rotate-45" aria-hidden />
                </span>
                {distance ?? "–"} m
              </p>
            </div>

            {/* Touch pad */}
            <div className="absolute left-2 bottom-2 grid grid-cols-3 gap-1">
              <span />
              <Pad
                label="Walk forward"
                onHold={(held) => setControl("forward", held)}
              >
                <ArrowUp className="w-5 h-5" aria-hidden />
              </Pad>
              <span />
              <Pad
                label="Turn left"
                onHold={(held) => setControl("left", held)}
              >
                <ArrowLeft className="w-5 h-5" aria-hidden />
              </Pad>
              <Pad
                label="Walk back"
                onHold={(held) => setControl("back", held)}
              >
                <ArrowDown className="w-5 h-5" aria-hidden />
              </Pad>
              <Pad
                label="Turn right"
                onHold={(held) => setControl("right", held)}
              >
                <ArrowRight className="w-5 h-5" aria-hidden />
              </Pad>
            </div>

            {/* Station prompt */}
            {near && !arrived && !menuOpen && (
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="pill-strong absolute right-2 bottom-2 h-11 px-4 inline-flex items-center gap-2 text-sm"
              >
                <TrainFront className="w-4 h-4" aria-hidden />
                Subway at {stationById.get(near)!.name}
                <kbd className="hidden sm:inline border border-white/70 px-1 font-mono text-[10px]">
                  E
                </kbd>
              </button>
            )}

            {/* Subway menu */}
            {menuOpen && near && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-3">
                <div className="w-full max-w-sm max-h-full overflow-y-auto bg-card border-3 border-border shadow-nb-lg p-4">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wide text-muted">
                    {stationById.get(near)!.name}
                  </p>
                  <p className="text-lg font-bold">Ride one stop to…</p>
                  <ul className="mt-3 grid gap-2">
                    {options.map((option) => (
                      <li key={option.id}>
                        <button
                          type="button"
                          onClick={() => ride(option.id)}
                          className="w-full border-2 border-border px-3 py-2 text-left text-sm font-semibold flex items-center gap-2 hover:bg-primary hover:text-white"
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
                          {option.id === to ? "★ " : ""}
                          {option.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    className="pill-soft mt-3 h-9 px-4 text-sm"
                  >
                    Stay here
                  </button>
                </div>
              </div>
            )}

            {/* Arrival */}
            {arrived && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-3">
                <div className="bg-card border-3 border-border shadow-nb-lg p-5 text-center">
                  <p className="text-xl font-bold">
                    You made it to {stationById.get(to)!.name}.
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {rides} subway {rides === 1 ? "ride" : "rides"}.
                  </p>
                  <button
                    type="button"
                    onClick={nextJob}
                    className="pill-strong mt-4 h-10 px-5 text-sm"
                  >
                    Next destination
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
        <span>Click the city, then walk with W A S D or the arrow keys.</span>
        <span>Drag to turn.</span>
        <span>E at a station takes the subway.</span>
        <span className="ml-auto tabular-nums">
          {rides} rides · {done} trips done
        </span>
      </p>
      <p className="mt-1 text-xs text-muted">
        Landmarks: {LANDMARKS.map((l) => l.name).join(", ")}, Central Park.
        Streets are {CELL} m apart in this model; the real city is far bigger.
      </p>
    </div>
  );
}
