/*
 * A simplified New York City subway: the main transfer hubs and terminals,
 * joined by the trunk lines. Positions are approximate and many stops are
 * left out, so this is a diagram to play on, not a map to travel by.
 */

export interface Station {
  id: string;
  name: string;
  lat: number;
  lon: number;
}

export interface Line {
  id: string;
  /** Services that share this trunk colour. */
  label: string;
  color: string;
  /** Text colour that reads on `color`. */
  ink: string;
  /** Each route is a run of station ids; consecutive stations are linked. */
  routes: string[][];
}

export const STATIONS: Station[] = [
  { id: "inwood", name: "Inwood–207 St", lat: 40.8681, lon: -73.9199 },
  { id: "s168", name: "168 St", lat: 40.8407, lon: -73.9395 },
  { id: "yankee", name: "161 St–Yankee Stadium", lat: 40.8279, lon: -73.9257 },
  { id: "s125", name: "125 St", lat: 40.811, lon: -73.9523 },
  { id: "lex125", name: "125 St–Lexington Av", lat: 40.8041, lon: -73.9375 },
  { id: "s96", name: "96 St", lat: 40.7939, lon: -73.9723 },
  { id: "s86", name: "86 St", lat: 40.7794, lon: -73.9556 },
  { id: "s72", name: "72 St", lat: 40.7785, lon: -73.982 },
  { id: "colcir", name: "59 St–Columbus Circle", lat: 40.7682, lon: -73.9819 },
  { id: "lex59", name: "Lexington Av/59 St", lat: 40.7627, lon: -73.9675 },
  { id: "timessq", name: "Times Sq–42 St", lat: 40.7553, lon: -73.9869 },
  { id: "bryant", name: "42 St–Bryant Park", lat: 40.7542, lon: -73.9843 },
  { id: "grandc", name: "Grand Central–42 St", lat: 40.7527, lon: -73.9772 },
  { id: "penn", name: "34 St–Penn Station", lat: 40.7506, lon: -73.9911 },
  { id: "herald", name: "34 St–Herald Sq", lat: 40.7496, lon: -73.9879 },
  { id: "s14a", name: "14 St–8 Av", lat: 40.74, lon: -74.002 },
  { id: "s14w", name: "14 St–6/7 Av", lat: 40.7379, lon: -73.9985 },
  { id: "unionsq", name: "14 St–Union Sq", lat: 40.7347, lon: -73.9906 },
  { id: "w4", name: "West 4 St", lat: 40.7323, lon: -74.0003 },
  {
    id: "bleecker",
    name: "Broadway–Lafayette St",
    lat: 40.7253,
    lon: -73.9962,
  },
  { id: "canal", name: "Canal St", lat: 40.719, lon: -74.0002 },
  { id: "delancey", name: "Delancey St–Essex St", lat: 40.7185, lon: -73.988 },
  { id: "chambers", name: "Chambers St", lat: 40.7142, lon: -74.0087 },
  {
    id: "bkbridge",
    name: "Brooklyn Bridge–City Hall",
    lat: 40.7131,
    lon: -74.0041,
  },
  { id: "fulton", name: "Fulton St", lat: 40.7102, lon: -74.0079 },
  { id: "sferry", name: "South Ferry", lat: 40.7019, lon: -74.013 },
  { id: "boro", name: "Borough Hall", lat: 40.6932, lon: -73.99 },
  { id: "jay", name: "Jay St–MetroTech", lat: 40.6923, lon: -73.9872 },
  { id: "dekalb", name: "DeKalb Av", lat: 40.6906, lon: -73.9818 },
  { id: "hoyt", name: "Hoyt–Schermerhorn Sts", lat: 40.6884, lon: -73.9851 },
  {
    id: "atlantic",
    name: "Atlantic Av–Barclays Ctr",
    lat: 40.6845,
    lon: -73.9777,
  },
  { id: "prospect", name: "Prospect Park", lat: 40.6616, lon: -73.9622 },
  {
    id: "coney",
    name: "Coney Island–Stillwell Av",
    lat: 40.5774,
    lon: -73.9812,
  },
  { id: "bedford", name: "Bedford Av", lat: 40.7171, lon: -73.9566 },
  {
    id: "lorimer",
    name: "Lorimer St–Metropolitan Av",
    lat: 40.7141,
    lon: -73.9502,
  },
  { id: "marcy", name: "Marcy Av", lat: 40.7083, lon: -73.9578 },
  { id: "bwayjct", name: "Broadway Junction", lat: 40.6787, lon: -73.9053 },
  { id: "courtsq", name: "Court Sq", lat: 40.7471, lon: -73.9453 },
  { id: "qboro", name: "Queensboro Plaza", lat: 40.7509, lon: -73.9402 },
  { id: "astoria", name: "Astoria–Ditmars Blvd", lat: 40.775, lon: -73.912 },
  {
    id: "jackson",
    name: "Jackson Hts–Roosevelt Av",
    lat: 40.7466,
    lon: -73.8912,
  },
  { id: "flushing", name: "Flushing–Main St", lat: 40.7596, lon: -73.83 },
  { id: "jamaica", name: "Jamaica Center", lat: 40.7021, lon: -73.801 },
  { id: "jfk", name: "Howard Beach–JFK Airport", lat: 40.6603, lon: -73.8303 },
];

export const LINES: Line[] = [
  {
    id: "red",
    label: "1·2·3",
    color: "#ee352e",
    ink: "#ffffff",
    routes: [
      ["s168", "s96", "s72", "colcir", "timessq", "penn", "s14w", "chambers"],
      ["chambers", "sferry"],
      ["chambers", "fulton", "boro", "atlantic"],
    ],
  },
  {
    id: "green",
    label: "4·5·6",
    color: "#00933c",
    ink: "#ffffff",
    routes: [
      [
        "yankee",
        "lex125",
        "s86",
        "lex59",
        "grandc",
        "unionsq",
        "bleecker",
        "canal",
        "bkbridge",
        "fulton",
        "boro",
        "atlantic",
      ],
    ],
  },
  {
    id: "blue",
    label: "A·C·E",
    color: "#0039a6",
    ink: "#ffffff",
    routes: [
      [
        "inwood",
        "s168",
        "s125",
        "colcir",
        "timessq",
        "penn",
        "s14a",
        "w4",
        "chambers",
        "fulton",
        "jay",
        "hoyt",
        "bwayjct",
        "jfk",
      ],
      ["timessq", "lex59", "courtsq", "jackson", "jamaica"],
    ],
  },
  {
    id: "orange",
    label: "B·D·F·M",
    color: "#ff6319",
    ink: "#0a0a0a",
    routes: [
      [
        "yankee",
        "s125",
        "colcir",
        "bryant",
        "herald",
        "w4",
        "bleecker",
        "atlantic",
        "coney",
      ],
      ["bleecker", "delancey", "jay"],
      ["delancey", "marcy"],
      ["s14w", "w4"],
    ],
  },
  {
    id: "yellow",
    label: "N·Q·R·W",
    color: "#fccc0a",
    ink: "#0a0a0a",
    routes: [
      [
        "astoria",
        "qboro",
        "lex59",
        "timessq",
        "herald",
        "unionsq",
        "canal",
        "dekalb",
        "atlantic",
        "prospect",
        "coney",
      ],
      ["dekalb", "jay"],
    ],
  },
  {
    id: "purple",
    label: "7",
    color: "#b933ad",
    ink: "#ffffff",
    routes: [
      [
        "flushing",
        "jackson",
        "qboro",
        "courtsq",
        "grandc",
        "bryant",
        "timessq",
      ],
    ],
  },
  {
    id: "grey",
    label: "L",
    color: "#a7a9ac",
    ink: "#0a0a0a",
    routes: [["s14a", "s14w", "unionsq", "bedford", "lorimer", "bwayjct"]],
  },
  {
    id: "brown",
    label: "J·Z",
    color: "#996633",
    ink: "#ffffff",
    routes: [["canal", "delancey", "marcy", "bwayjct", "jamaica"]],
  },
  {
    id: "lime",
    label: "G",
    color: "#6cbe45",
    ink: "#0a0a0a",
    routes: [["courtsq", "lorimer", "hoyt"]],
  },
  {
    id: "shuttle",
    label: "S",
    color: "#808183",
    ink: "#ffffff",
    routes: [["timessq", "grandc"]],
  },
];

export interface Segment {
  a: string;
  b: string;
  line: number;
}

/** Every link between two neighbouring stations, one per line that runs it. */
export const SEGMENTS: Segment[] = LINES.flatMap((line, index) =>
  line.routes.flatMap((route) =>
    route.slice(1).map((b, i) => ({ a: route[i], b, line: index })),
  ),
);

/** station id → neighbouring station id → indices of the lines joining them. */
export const NEIGHBOURS = new Map<string, Map<string, number[]>>();
for (const { a, b, line } of SEGMENTS) {
  for (const [from, to] of [
    [a, b],
    [b, a],
  ]) {
    const next = NEIGHBOURS.get(from) ?? new Map<string, number[]>();
    const lines = next.get(to) ?? [];
    if (!lines.includes(line)) lines.push(line);
    next.set(to, lines);
    NEIGHBOURS.set(from, next);
  }
}

export const stationById = new Map(STATIONS.map((s) => [s.id, s]));

/** A route with the fewest stops, by breadth-first search. */
export function shortestPath(from: string, to: string): string[] {
  const previous = new Map<string, string | null>([[from, null]]);
  const queue = [from];
  for (let head = 0; head < queue.length; head++) {
    const here = queue[head];
    if (here === to) break;
    for (const next of NEIGHBOURS.get(here)?.keys() ?? []) {
      if (!previous.has(next)) {
        previous.set(next, here);
        queue.push(next);
      }
    }
  }
  const path: string[] = [];
  for (let at: string | null = to; at; at = previous.get(at) ?? null)
    path.unshift(at);
  return path[0] === from ? path : [];
}

const LAT0 = 40.73;
const LON0 = -73.93;

/**
 * Flat position of a point on the map: x grows east, z grows north, in units
 * of an eighth of a degree of latitude. East-west is widened, because
 * Manhattan is narrow and its lines would otherwise sit on top of each other.
 */
export function groundOf(lat: number, lon: number) {
  return {
    x: (lon - LON0) * Math.cos((LAT0 * Math.PI) / 180) * 8 * 1.6,
    z: (lat - LAT0) * 8,
  };
}
