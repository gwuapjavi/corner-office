// Shared building blocks for the pixel-art tower scene.
// Everything is drawn at low resolution (about 200px wide) and scaled up,
// so each "pixel" here becomes a crisp square on screen.

export type G = CanvasRenderingContext2D;

export const FH = 36; // height of one floor in art pixels (34 room + 2 slab)
export const TOP_FLOOR = 70;
// Tower width per zone. It steps in at every promotion, like an art deco tower.
export const TOWER_W = [128, 120, 112, 104, 96, 88, 80];
// The elevator mast runs up the right side of the tower (offsets from tower center).
export const MAST_L = 66;
export const MAST_R = 77;

export const zoneOf = (floor: number) => Math.min(6, Math.max(0, Math.floor(floor / 10)));
// Floor 0 is the basement: it sits below street level (altitude 0).
export const floorBottomAlt = (floor: number) => (floor - 1) * FH;

export const INK = "#0b0a14";

// 4x4 ordered-dither matrix: the classic way old games faked gradients.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x: number, y: number) => BAYER[((y & 3) << 2) | (x & 3)];

// Cheap repeatable "random" number from up to 3 integers. Returns 0 to 1.
export function hash(a: number, b = 0, c = 0): number {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

export function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rect(g: G, x: number, y: number, w: number, h: number, c: string) {
  if (w <= 0 || h <= 0) return;
  g.fillStyle = c;
  g.fillRect(Math.floor(x), Math.floor(y), Math.round(w), Math.round(h));
}

export function px(g: G, x: number, y: number, c: string) {
  g.fillStyle = c;
  g.fillRect(Math.floor(x), Math.floor(y), 1, 1);
}

// Draw a little sprite from strings: each character is a color key, "." is empty.
export function sprite(
  g: G,
  x: number,
  y: number,
  rows: readonly string[],
  pal: Record<string, string>,
  flip = false,
) {
  for (let j = 0; j < rows.length; j++) {
    const row = rows[j];
    for (let i = 0; i < row.length; i++) {
      const c = pal[row[i]];
      if (!c) continue;
      g.fillStyle = c;
      g.fillRect(Math.floor(x + (flip ? row.length - 1 - i : i)), Math.floor(y + j), 1, 1);
    }
  }
}

export function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.max(1, w);
  c.height = Math.max(1, h);
  return c;
}

// Clip drawing to a rectangle *minus* a hole (used for walls around windows,
// so the real sky behind the tower shows through).
export function withHole(
  g: G,
  x: number,
  y: number,
  w: number,
  h: number,
  hx: number,
  hy: number,
  hw: number,
  hh: number,
  draw: () => void,
) {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.rect(hx, hy, hw, hh);
  g.clip("evenodd");
  draw();
  g.restore();
}

// ---- Tiny 3x5 pixel font for signs inside the world ----
const GLYPHS: Record<string, string> = {
  A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110",
  E: "111100110100111", F: "111100110100100", G: "011100101101011", H: "101101111101101",
  I: "111010010010111", J: "001001001101010", K: "101101110101101", L: "100100100100111",
  M: "101111111101101", N: "110101101101101", O: "010101101101010", P: "110101110100100",
  Q: "010101101110011", R: "110101110101101", S: "011100010001110", T: "111010010010010",
  U: "101101101101111", V: "101101101101010", W: "101101111111101", X: "101101010101101",
  Y: "101101010010010", Z: "111001010100111",
  "0": "111101101101111", "1": "010110010010111", "2": "110001010100111", "3": "110001010001110",
  "4": "101101111001001", "5": "111100110001110", "6": "011100111101111", "7": "111001010010010",
  "8": "111101111101111", "9": "111101111001110",
  $: "011110010011110", ":": "000010000010000", ".": "000000000000010", "!": "010010010000010",
  "-": "000000111000000", "%": "101001010100101", "?": "110001010000010", "'": "010010000000000",
  "&": "010101010101011", "/": "001001010100100", "+": "000010111010000", " ": "000000000000000",
};

export const textWidth = (s: string) => Math.max(0, s.length * 4 - 1);

export function text(g: G, s: string, x: number, y: number, c: string) {
  g.fillStyle = c;
  const str = s.toUpperCase();
  for (let k = 0; k < str.length; k++) {
    const glyph = GLYPHS[str[k]] ?? GLYPHS["?"];
    for (let i = 0; i < 15; i++) {
      if (glyph[i] === "1") g.fillRect(Math.floor(x) + k * 4 + (i % 3), Math.floor(y) + Math.floor(i / 3), 1, 1);
    }
  }
}
