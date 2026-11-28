/**
 * Small, dependency-free generative art used for post covers: fractal value
 * noise quantised to a four-colour ramp with an 8x8 Bayer matrix.
 */

const BAYER8 = (() => {
  const m = [
    [0, 2],
    [3, 1],
  ];
  let size = 2;
  let matrix = m;
  while (size < 8) {
    const next: number[][] = Array.from({ length: size * 2 }, () => []);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const v = matrix[y][x] * 4;
        next[y][x] = v;
        next[y][x + size] = v + 2;
        next[y + size][x] = v + 3;
        next[y + size][x + size] = v + 1;
      }
    }
    matrix = next;
    size *= 2;
  }
  return matrix.map((row) => row.map((v) => (v + 0.5) / 64));
})();

/** A deterministic 32-bit hash of a string. */
export function hashString(text: string): number {
  let h = 2166136261;
  for (const char of text) {
    h ^= char.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function lattice(seed: number) {
  return (x: number, y: number) => {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ seed;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
}

function makeNoise(seed: number) {
  const rand = lattice(seed);
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const noise = (x: number, y: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const u = smooth(x - xi);
    const v = smooth(y - yi);
    const a = rand(xi, yi);
    const b = rand(xi + 1, yi);
    const c = rand(xi, yi + 1);
    const d = rand(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  return (x: number, y: number) => {
    let value = 0;
    let amplitude = 0.5;
    for (let i = 0; i < 4; i++) {
      value += amplitude * noise(x, y);
      x = x * 2.03 + 1.7;
      y = y * 2.03 + 9.2;
      amplitude *= 0.5;
    }
    return value;
  };
}

export const coverPalettes: [string, string, string, string][] = [
  ["#0047d6", "#0066ff", "#4d94ff", "#dce9ff"], // blue
  ["#0b0b0d", "#3a3a40", "#9a9aa2", "#f2f2f3"], // ink
  ["#07206b", "#1b4fd8", "#38bdf8", "#e0f7ff"], // deep sea
  ["#111113", "#0066ff", "#7fb0ff", "#ffffff"], // ink and blue
];

const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};

/**
 * Paints a dithered cover for `seed` into `ctx`. `time` shifts the field so
 * successive calls animate it. Draws at `cell`-pixel resolution.
 */
export function paintCover(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  seed: number,
  time = 0,
  cell = 4,
) {
  const cols = Math.max(1, Math.ceil(width / cell));
  const rows = Math.max(1, Math.ceil(height / cell));
  const fbm = makeNoise(seed);
  const palette = coverPalettes[seed % coverPalettes.length].map(rgb);
  const scale = 2.2 + (seed % 7) * 0.25;
  const angle = ((seed >>> 3) % 360) * (Math.PI / 180);
  const image = ctx.createImageData(cols, rows);

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const u = (x / rows) * scale;
      const v = (y / rows) * scale;
      const qx = fbm(u + time * 0.15, v);
      const qy = fbm(u + 5.2, v - time * 0.1);
      let value = fbm(
        u + 3 * qx + Math.cos(angle),
        v + 3 * qy + Math.sin(angle),
      );
      value = Math.min(1, Math.max(0, (value - 0.2) * 1.7));
      const level = Math.min(3, Math.floor(value * 3 + BAYER8[y % 8][x % 8]));
      const [r, g, b] = palette[level];
      const i = (y * cols + x) * 4;
      image.data[i] = r;
      image.data[i + 1] = g;
      image.data[i + 2] = b;
      image.data[i + 3] = 255;
    }
  }
  return image;
}
