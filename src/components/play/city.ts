/*
 * The walkable city: a stylised New York laid out on a square street grid.
 * Stations sit where the subway data puts them; buildings fill every block
 * near a subway line, tallest around Midtown and the Financial District.
 * It is a toy model, not a survey: streets are axis-aligned and the scale
 * is compressed so that a walk between neighbouring stops takes seconds.
 */

import { SEGMENTS, STATIONS, groundOf } from "./subway";

/** World units per map unit. */
const WORLD = 3000;
/** A block and the street beside it. */
export const CELL = 64;
/** Footprint of a building within its cell. */
export const LOT = 34;
const BODY = 2.2;

export interface Spot {
  x: number;
  z: number;
}

/** World position: x east, z south (three.js looks down −z, so north is −z). */
export function worldOf(lat: number, lon: number): Spot {
  const ground = groundOf(lat, lon);
  return { x: ground.x * WORLD, z: -ground.z * WORLD };
}

const cellOf = (value: number) => Math.round(value / CELL);
const key = (cx: number, cz: number) => `${cx},${cz}`;

/**
 * Each station stands in the middle of its own block, which is kept clear as
 * a plaza. Two stations that fall in the same block are moved apart.
 */
export const STATION_SPOT = new Map<string, Spot>();
{
  const taken = new Set<string>();
  for (const station of STATIONS) {
    const exact = worldOf(station.lat, station.lon);
    let cx = cellOf(exact.x);
    const cz = cellOf(exact.z);
    while (taken.has(key(cx, cz))) cx += 1;
    taken.add(key(cx, cz));
    STATION_SPOT.set(station.id, { x: cx * CELL, z: cz * CELL });
  }
}

/** The street corner beside a station: where riders come up. */
export const exitOf = (id: string): Spot => {
  const spot = STATION_SPOT.get(id)!;
  return { x: spot.x + CELL / 2, z: spot.z + CELL / 2 };
};

/** Cells close enough to a subway line to be built up. */
const urban = new Set<string>();
/** Cells kept open: station plazas. */
const plaza = new Set<string>();

const mark = (spot: Spot, reach: number) => {
  const cx = cellOf(spot.x);
  const cz = cellOf(spot.z);
  for (let dx = -reach; dx <= reach; dx++)
    for (let dz = -reach; dz <= reach; dz++)
      if (dx * dx + dz * dz <= reach * reach + 1)
        urban.add(key(cx + dx, cz + dz));
};

for (const spot of STATION_SPOT.values()) {
  mark(spot, 5);
  plaza.add(key(cellOf(spot.x), cellOf(spot.z)));
}
for (const segment of SEGMENTS) {
  const a = STATION_SPOT.get(segment.a)!;
  const b = STATION_SPOT.get(segment.b)!;
  const steps = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / CELL);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    mark({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t }, 2);
  }
}

/** Central Park, as a rectangle. */
const parkA = worldOf(40.8003, -73.9818);
const parkB = worldOf(40.7644, -73.9493);
export const PARK = {
  x0: Math.min(parkA.x, parkB.x),
  x1: Math.max(parkA.x, parkB.x),
  z0: Math.min(parkA.z, parkB.z),
  z1: Math.max(parkA.z, parkB.z),
};
const inPark = (x: number, z: number) =>
  x > PARK.x0 - LOT / 2 &&
  x < PARK.x1 + LOT / 2 &&
  z > PARK.z0 - LOT / 2 &&
  z < PARK.z1 + LOT / 2;

export const LANDMARKS = [
  { name: "Empire State Building", ...worldOf(40.7484, -73.9857), height: 330 },
  {
    name: "One World Trade Center",
    ...worldOf(40.7127, -74.0134),
    height: 380,
  },
];
const landmarkCells = new Map(
  LANDMARKS.map((l) => [key(cellOf(l.x), cellOf(l.z)), l]),
);

const hash = (cx: number, cz: number, salt: number) => {
  let h = Math.imul(cx, 374761393) ^ Math.imul(cz, 668265263) ^ salt;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const midtown = worldOf(40.7545, -73.982);
const downtown = worldOf(40.7102, -74.0079);
const bump = (x: number, z: number, centre: Spot, spread: number) =>
  Math.exp(-((x - centre.x) ** 2 + (z - centre.z) ** 2) / (2 * spread ** 2));

export interface Building {
  x: number;
  z: number;
  height: number;
  /** 0..1, picks the colour. */
  tint: number;
  landmark: boolean;
}

/** The building standing in a cell, if any. */
export function buildingAt(cx: number, cz: number): Building | null {
  const k = key(cx, cz);
  if (!urban.has(k) || plaza.has(k)) return null;
  const x = cx * CELL;
  const z = cz * CELL;
  if (inPark(x, z)) return null;
  const landmark = landmarkCells.get(k);
  if (landmark)
    return { x, z, height: landmark.height, tint: 0, landmark: true };
  const density = Math.max(
    bump(x, z, midtown, 520),
    0.85 * bump(x, z, downtown, 300),
  );
  const height =
    14 + hash(cx, cz, 1) * 26 + density * (50 + hash(cx, cz, 2) * 170);
  return { x, z, height, tint: hash(cx, cz, 3), landmark: false };
}

/** Whether a person standing at (x, z) would be inside a building. */
export function blocked(x: number, z: number, margin = BODY): boolean {
  const cx = cellOf(x);
  const cz = cellOf(z);
  if (!buildingAt(cx, cz)) return false;
  const half = LOT / 2 + margin;
  return Math.abs(x - cx * CELL) < half && Math.abs(z - cz * CELL) < half;
}

/** The nearest station and how far away it is. */
export function nearestStation(x: number, z: number) {
  let best = { id: STATIONS[0].id, distance: Infinity };
  for (const [id, spot] of STATION_SPOT) {
    const distance = Math.hypot(spot.x - x, spot.z - z);
    if (distance < best.distance) best = { id, distance };
  }
  return best;
}

export { cellOf };
