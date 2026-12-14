// Everything behind the tower: sky bands, Earth, stars, planets, satellites,
// clouds, planes, birds and the city skyline.

import { bayer, FH, G, hash, makeCanvas, px, rect, seeded, text, textWidth } from "./core";

// ---- Sky colors by altitude (in floors). Banded with a thin dither between, like old consoles. ----
const SKY: [number, number][] = [
  [0, 0xa8e4ff],
  [12, 0x7ccdf8],
  [26, 0x4aa0e4],
  [37, 0x3a7cd0],
  [44, 0xd4e4f4], // inside the cloud deck: everything goes pale
  [49, 0x2a4a9a],
  [54, 0x1a2468],
  [59, 0x120e40],
  [64, 0x07051a],
];

const abgr = (rgb: number) => ((255 << 24) | ((rgb & 255) << 16) | (rgb & 0xff00) | ((rgb >> 16) & 255)) >>> 0;
const SKY_ABGR = SKY.map(([f, c]) => [f, abgr(c)] as const);

const EARTH = {
  ocean: abgr(0x1f4fa0),
  land: abgr(0x3f8a3a),
  desert: abgr(0xb89a5a),
  cloud: abgr(0xe8f0f8),
  rim: abgr(0x9ad8ff),
  glow: abgr(0x5ab8f0),
};
const EARTH_R = 420;

export type SkyAssets = {
  img: ImageData | null;
  buf: Uint32Array | null;
  land: Uint8Array; // 512 x 128 map: 0 ocean, 1 land, 2 desert, 3 cloud
  stars: { u: number; alt: number; ph: number; sp: number; big: boolean; k: number }[];
  clouds: { alt: number; x0: number; sp: number; p: number; shape: number; front: boolean }[];
  cloudShapes: HTMLCanvasElement[];
  cloudShapesDither: HTMLCanvasElement[];
  planet: HTMLCanvasElement;
  moon: HTMLCanvasElement;
  near: { x: number; c: HTMLCanvasElement }[];
  far: { x: number; c: HTMLCanvasElement }[];
};

// ---------------- one-time asset building ----------------
function valueNoise(rand: () => number, gw: number, gh: number) {
  const grid = Array.from({ length: gw * gh }, () => rand());
  return (u: number, v: number) => {
    const x0 = Math.floor(u);
    const y0 = Math.floor(v);
    const fx = u - x0;
    const fy = v - y0;
    const at = (x: number, y: number) => grid[(((y % gh) + gh) % gh) * gw + (((x % gw) + gw) % gw)];
    const sx = fx * fx * (3 - 2 * fx);
    const syy = fy * fy * (3 - 2 * fy);
    const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * sx;
    const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * sx;
    return a + (b - a) * syy;
  };
}

function makeCloud(rand: () => number, w: number, h: number): HTMLCanvasElement {
  const c = makeCanvas(w, h);
  const g = c.getContext("2d")!;
  const n = 3 + Math.floor(rand() * 4);
  const puffs = Array.from({ length: n }, (_, i) => {
    const r = h * (0.3 + rand() * 0.35);
    const cx = r + ((w - 2 * r) * (i + rand() * 0.6)) / n;
    return { cx, cy: h - r * 0.8, r };
  });
  puffs.push({ cx: w / 2, cy: h - h * 0.45, r: h * 0.6 });
  const inside = (x: number, y: number) =>
    y < h && y >= 0 && puffs.some((p) => (x - p.cx) ** 2 + (y - p.cy) ** 2 <= p.r * p.r);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!inside(x + 0.5, y + 0.5)) continue;
      let col = "#ffffff";
      if (y >= h - 2) col = "#b4c4dc";
      else if (y >= h * 0.62) col = bayer(x, y) < 8 ? "#d6e2f0" : "#c4d4e8";
      else if (!inside(x + 0.5, y - 1.5)) col = "#ffffff";
      else if (y > h * 0.45 && bayer(x, y) < 4) col = "#e8f0f8";
      g.fillStyle = col;
      g.fillRect(x, y, 1, 1);
    }
  return c;
}

function ditherCopy(src: HTMLCanvasElement): HTMLCanvasElement {
  const c = makeCanvas(src.width, src.height);
  const g = c.getContext("2d")!;
  g.drawImage(src, 0, 0);
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (bayer(x, y) < 7) g.clearRect(x, y, 1, 1);
  return c;
}

function makePlanet(): HTMLCanvasElement {
  const R = 13;
  const W = 46;
  const H = 30;
  const c = makeCanvas(W, H);
  const g = c.getContext("2d")!;
  const cx = 23;
  const cy = 15;
  const ring = (x: number, y: number) => {
    const d = ((x - cx) / 22) ** 2 + ((y - cy) / 5.5) ** 2;
    return d <= 1 && d >= 0.62;
  };
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const dx = x - cx + 0.5;
      const dy = y - cy + 0.5;
      const inDisc = dx * dx + dy * dy <= R * R;
      let col: string | null = null;
      if (inDisc) {
        const light = (-dx - dy) / (R * 1.4);
        const band = Math.floor((dy + R) / 4) % 2;
        col = light > 0.35 ? "#f4c088" : light > -0.25 ? (band ? "#e0904a" : "#d8803a") : bayer(x, y) < 8 ? "#a0582a" : "#b0602a";
      }
      if (ring(x, y) && (dy > 0 || !inDisc)) col = (x + y) % 3 === 0 ? "#b8a880" : "#d8c8a0";
      if (col) {
        g.fillStyle = col;
        g.fillRect(x, y, 1, 1);
      }
    }
  return c;
}

function makeMoon(): HTMLCanvasElement {
  const R = 9;
  const c = makeCanvas(R * 2 + 1, R * 2 + 1);
  const g = c.getContext("2d")!;
  const craters = [[-3, -2, 2.2], [3, 3, 1.8], [2, -4, 1.3], [-4, 4, 1.2]];
  for (let y = -R; y <= R; y++)
    for (let x = -R; x <= R; x++) {
      if (x * x + y * y > R * R) continue;
      let col = x + y > 6 ? "#8a8a96" : "#d0d0d8";
      for (const [ccx, ccy, cr] of craters) if ((x - ccx) ** 2 + (y - ccy) ** 2 <= cr * cr) col = "#a8a8b4";
      g.fillStyle = col;
      g.fillRect(x + R, y + R, 1, 1);
    }
  return c;
}

const NEAR_COLORS = ["#5a6478", "#6a5a64", "#4a5a6a", "#7a7068", "#3a4a5e", "#5e5a4e"];

function makeBuilding(rand: () => number, w: number, h: number, far: boolean): HTMLCanvasElement {
  const roof = far ? 0 : 12;
  const c = makeCanvas(w, h + roof);
  const g = c.getContext("2d")!;
  const body = far ? (rand() < 0.5 ? "#8fb0d0" : "#80a4c8") : NEAR_COLORS[Math.floor(rand() * NEAR_COLORS.length)];
  rect(g, 0, roof, w, h, body);
  if (far) {
    for (let y = roof + 4; y < h + roof; y += 6) for (let x = 2; x < w - 2; x += 4) if (rand() < 0.25) px(g, x, y, "#b8d4ec");
    return c;
  }
  rect(g, 0, roof, 1, h, "#ffffff22");
  rect(g, w - 1, roof, 1, h, "#00000033");
  rect(g, 0, roof, w, 2, "#00000033");
  for (let y = roof + 4; y < h + roof - 2; y += 5)
    for (let x = 2; x < w - 2; x += 4) rect(g, x, y, 2, 3, rand() < 0.35 ? "#ffe9a6" : "#2a3446");
  const kind = rand();
  if (kind < 0.3) {
    // water tower
    const x = 3 + Math.floor(rand() * Math.max(1, w - 10));
    rect(g, x, roof - 8, 6, 6, "#8a5a3a");
    rect(g, x + 1, roof - 9, 4, 1, "#6a4028");
    rect(g, x, roof - 2, 1, 2, "#3a2414");
    rect(g, x + 5, roof - 2, 1, 2, "#3a2414");
  } else if (kind < 0.55) {
    rect(g, Math.floor(w / 2), roof - 11, 1, 11, "#3a3a46");
    px(g, Math.floor(w / 2), roof - 12, "#ff3030");
  } else if (kind < 0.7) {
    rect(g, 3, roof - 4, w - 6, 4, body);
    rect(g, 6, roof - 7, w - 12, 3, body);
  }
  return c;
}

export function createSkyAssets(): SkyAssets {
  const rand = seeded(20270111);
  // Earth map
  const n1 = valueNoise(rand, 32, 8);
  const n2 = valueNoise(rand, 64, 16);
  const n3 = valueNoise(rand, 48, 12);
  const land = new Uint8Array(512 * 128);
  for (let v = 0; v < 128; v++)
    for (let u = 0; u < 512; u++) {
      const a = n1(u / 16, v / 16) * 0.7 + n2(u / 8, v / 8) * 0.3;
      const cl = n3(u / 10.67, v / 10.67);
      land[v * 512 + u] = cl > 0.7 ? 3 : a > 0.56 ? (a > 0.68 ? 2 : 1) : 0;
    }

  const stars = Array.from({ length: 140 }, () => ({
    u: rand(),
    alt: 30 + rand() * 90,
    ph: rand() * 6.28,
    sp: 0.6 + rand() * 2.2,
    big: rand() < 0.1,
    k: rand(),
  }));

  const cloudShapes = [
    makeCloud(rand, 22, 8),
    makeCloud(rand, 30, 10),
    makeCloud(rand, 38, 12),
    makeCloud(rand, 48, 14),
    makeCloud(rand, 60, 16),
    makeCloud(rand, 26, 6),
  ];
  const cloudShapesDither = cloudShapes.map(ditherCopy);
  const clouds: SkyAssets["clouds"] = [];
  const add = (count: number, lo: number, hi: number, shapes: number[], ps: number[], front = false) => {
    for (let i = 0; i < count; i++)
      clouds.push({
        alt: lo + rand() * (hi - lo),
        x0: rand() * 760 - 380,
        sp: (2 + rand() * 4) * (rand() < 0.5 ? -1 : 1),
        p: ps[Math.floor(rand() * ps.length)],
        shape: shapes[Math.floor(rand() * shapes.length)],
        front,
      });
  };
  add(22, 4, 37, [0, 1, 2, 5], [0.7, 0.9]); // scattered fair-weather clouds
  add(48, 39.5, 47.5, [2, 3, 4, 1], [0.9, 0.75]); // the cloud deck
  add(8, 49, 55, [5, 0], [0.7]); // thin wisps above it
  add(12, 40.5, 47, [3, 4, 2], [1.12], true); // a few drifting in front of the tower
  clouds.sort((a, b) => a.p - b.p);

  const near: SkyAssets["near"] = [];
  const far: SkyAssets["far"] = [];
  const skyline = (list: SkyAssets["near"], from: number, to: number, isFar: boolean) => {
    let x = from;
    while (x < to) {
      const w = (isFar ? 22 : 18) + Math.floor(rand() * 24);
      const roll = rand();
      const h = isFar
        ? 40 + Math.floor(rand() * 260)
        : roll < 0.12
          ? 600 + Math.floor(rand() * 420)
          : roll < 0.4
            ? 260 + Math.floor(rand() * 300)
            : 60 + Math.floor(rand() * 200);
      list.push({ x, c: makeBuilding(rand, w, h, isFar) });
      x += w + Math.floor(rand() * (isFar ? 4 : 7));
    }
  };
  skyline(far, -360, 360, true);
  skyline(near, -380, -62, false);
  skyline(near, 82, 380, false);

  return { img: null, buf: null, land, stars, clouds, cloudShapes, cloudShapesDither, planet: makePlanet(), moon: makeMoon(), near, far };
}

// ---------------- per-frame drawing ----------------
export type Frame = {
  g: G;
  W: number;
  H: number;
  cx: number;
  focusY: number;
  camY: number; // altitude (px) at the focus point
  camF: number; // camera floor (float)
  t: number;
  A: SkyAssets;
};

const floorsAtRow = (f: Frame, row: number) => (f.camY + (f.focusY - row)) / FH + 1;
export const horizonY = (f: Frame) => (f.camF >= 46 ? f.focusY + 10 + Math.round((f.camF - 46) * 6) : Infinity);

export function drawSkyAndEarth(f: Frame) {
  const { g, W, H, A } = f;
  if (!A.img || A.img.width !== W || A.img.height !== H) {
    A.img = g.createImageData(W, H);
    A.buf = new Uint32Array(A.img.data.buffer);
  }
  const buf = A.buf!;
  const hz = horizonY(f);
  const ecy = hz + EARTH_R;
  const rot = Math.floor(f.t * 4);
  for (let y = 0; y < H; y++) {
    const fl = floorsAtRow(f, y);
    let i = 0;
    while (i < SKY_ABGR.length - 2 && fl >= SKY_ABGR[i + 1][0]) i++;
    const [f1, c1] = SKY_ABGR[i];
    const [f2, c2] = SKY_ABGR[i + 1];
    const tt = Math.max(0, Math.min(1, ((fl - f1) / (f2 - f1) - 0.38) / 0.24));
    const base = y * W;
    if (tt <= 0) buf.fill(c1, base, base + W);
    else if (tt >= 1) buf.fill(c2, base, base + W);
    else {
      const lvl = tt * 16;
      for (let x = 0; x < W; x++) buf[base + x] = bayer(x, y) < lvl ? c2 : c1;
    }
    // Earth, once we're high enough to see it
    if (y >= hz - 3) {
      const dy = y - ecy;
      const outer = (EARTH_R + 3) ** 2 - dy * dy;
      if (outer <= 0) continue;
      const hwGlow = Math.sqrt(outer);
      const inner = EARTH_R * EARTH_R - dy * dy;
      const hw = inner > 0 ? Math.sqrt(inner) : -1;
      const xa = Math.max(0, Math.ceil(f.cx - hwGlow));
      const xb = Math.min(W - 1, Math.floor(f.cx + hwGlow));
      const v = (((y - hz) % 128) + 128) % 128;
      for (let x = xa; x <= xb; x++) {
        const dx = Math.abs(x - f.cx);
        if (dx > hw) {
          if (bayer(x, y) < 9) buf[base + x] = EARTH.glow;
          continue;
        }
        if (hw - dx < 2 || y - hz < 2) {
          buf[base + x] = EARTH.rim;
          continue;
        }
        const u = ((((x - f.cx + rot) % 512) + 512) % 512) | 0;
        const kind = A.land[v * 512 + u];
        buf[base + x] = kind === 3 ? EARTH.cloud : kind === 2 ? EARTH.desert : kind === 1 ? EARTH.land : EARTH.ocean;
      }
    }
  }
  g.putImageData(A.img, 0, 0);
}

export function drawSpace(f: Frame) {
  const { g, W, H, t, A, camY, focusY } = f;
  const hz = horizonY(f);
  // stars
  for (const s of A.stars) {
    const y = Math.round(focusY - (s.alt * FH - camY) * 0.25);
    if (y < 0 || y >= H || y >= hz - 4) continue;
    const fl = floorsAtRow(f, y);
    if (fl < 47 || s.k > (fl - 47) / 8) continue;
    const x = Math.floor(s.u * W);
    const b = Math.sin(t * s.sp + s.ph);
    if (b < -0.4) continue;
    const col = b > 0.55 ? "#ffffff" : "#8a90c0";
    px(g, x, y, col);
    if (s.big && b > 0.55) {
      px(g, x - 1, y, "#8a90c0");
      px(g, x + 1, y, "#8a90c0");
      px(g, x, y - 1, "#8a90c0");
      px(g, x, y + 1, "#8a90c0");
    }
  }
  if (f.camF < 46) return;
  const darkEnough = (y: number) => floorsAtRow(f, y) >= 51;
  // moon and ringed planet, very far away (they barely move)
  const my = Math.round(focusY - (61 * FH - camY) * 0.3);
  if (darkEnough(my)) g.drawImage(A.moon, Math.floor(f.cx - W * 0.36), my - 9);
  const py = Math.round(focusY - (69 * FH - camY) * 0.25);
  if (darkEnough(py)) g.drawImage(A.planet, Math.floor(f.cx + W * 0.24), py - 15);
  // satellites
  const sats = [
    { alt: 56, p: 0.6, sp: 7, dir: 1, off: 30 },
    { alt: 63.5, p: 0.5, sp: 5, dir: -1, off: 150 },
    { alt: 67, p: 0.45, sp: 3.5, dir: 1, off: 90, station: true },
  ];
  for (const s of sats) {
    const y = Math.round(focusY - (s.alt * FH - camY) * s.p);
    if (y < -8 || y > H + 8 || !darkEnough(y) || y > hz - 6) continue;
    const span = W + 60;
    const x = Math.floor(((((s.off + s.dir * s.sp * t) % span) + span) % span) - 30);
    if (s.station) {
      rect(g, x - 9, y - 1, 7, 3, "#2a4ad9");
      rect(g, x + 4, y - 1, 7, 3, "#2a4ad9");
      for (let k = 0; k < 7; k += 2) {
        px(g, x - 9 + k, y, "#6a8aff");
        px(g, x + 4 + k, y, "#6a8aff");
      }
      rect(g, x - 2, y - 2, 6, 5, "#d8d8e0");
      rect(g, x, y - 4, 2, 2, "#e0b23c");
    } else {
      rect(g, x - 5, y, 4, 2, "#2a4ad9");
      rect(g, x + 3, y, 4, 2, "#2a4ad9");
      rect(g, x - 1, y - 1, 4, 4, "#d9a933");
      px(g, x + 1, y - 2, "#d8d8e0");
    }
    if (Math.floor(t * 2 + s.off) % 2) px(g, x + 1, y + 3, "#ff4040");
  }
  // the odd shooting star
  const cycle = Math.floor(t / 7);
  const ph = t % 7;
  if (f.camF > 52 && ph < 0.7) {
    const sx = Math.floor(hash(cycle, 1) * W * 0.7);
    const syy = Math.floor(hash(cycle, 2) * Math.min(H, focusY) * 0.6);
    const hx = sx + Math.floor(ph * 90);
    const hy = syy + Math.floor(ph * 40);
    for (let k = 0; k < 7; k++) px(g, hx - k * 2, hy - k, k < 2 ? "#ffffff" : k < 4 ? "#c8d0ff" : "#6a70a0");
  }
}

export function drawClouds(f: Frame, front: boolean, minP: number, maxP: number) {
  const { g, W, H, t, A, camY, focusY, cx } = f;
  for (const c of A.clouds) {
    if (c.front !== front || c.p < minP || c.p > maxP) continue;
    const img = (front ? A.cloudShapesDither : A.cloudShapes)[c.shape];
    const y = Math.round(focusY - (c.alt * FH - camY) * c.p) - img.height;
    if (y > H || y + img.height < 0) continue;
    const pos = ((((c.x0 + c.sp * t + 380) % 760) + 760) % 760) - 380;
    const x = Math.floor(cx + pos - img.width / 2);
    if (x > W || x + img.width < 0) continue;
    g.drawImage(img, x, y);
  }
}

const BANNERS = ["SUPERDAY TODAY", "BONUS SZN", "RIP WEEKENDS", "NOW HIRING: UNPAID", "SYNERGY"];

export function drawFlyers(f: Frame) {
  const { g, W, H, t, camY, focusY } = f;
  const at = (alt: number, p: number) => Math.round(focusY - (alt * FH - camY) * p);
  // birds near the ground
  const by = at(5, 0.95);
  if (by > -10 && by < H + 10) {
    const bx = Math.floor((((t * 12) % (W + 80)) + W + 80) % (W + 80)) - 40;
    const flap = Math.floor(t * 4) % 2;
    for (const [dx, dy] of [[0, 0], [6, 3], [-5, 4]]) {
      const x = bx + dx;
      const y = by + dy;
      px(g, x, y + (flap ? 0 : 1), "#2a2a34");
      px(g, x + 1, y + (flap ? 1 : 0), "#2a2a34");
      px(g, x + 2, y + (flap ? 0 : 1), "#2a2a34");
    }
  }
  // planes
  const planes = [
    { alt: 17, sp: 20, dir: 1, banner: false, off: 0 },
    { alt: 26, sp: 13, dir: -1, banner: true, off: 200 },
  ];
  for (const pl of planes) {
    const y = at(pl.alt, 0.85);
    if (y < -12 || y > H + 12) continue;
    const label = BANNERS[Math.floor((t * pl.sp + pl.off) / (W + 260)) % BANNERS.length];
    const bw = pl.banner ? textWidth(label) + 6 : 0;
    const span = W + 60 + bw + 40;
    const prog = (((t * pl.sp + pl.off) % span) + span) % span;
    const x = pl.dir > 0 ? Math.floor(prog - 30 - bw) : Math.floor(W + 30 + bw - prog);
    const m = (rx: number, ry: number, rw: number, rh: number, c: string) =>
      rect(g, pl.dir > 0 ? x + rx : x + 15 - rx - rw, y + ry, rw, rh, c);
    m(0, 0, 2, 2, "#d03a3a");
    m(0, 2, 14, 3, "#f4f4f4");
    m(14, 3, 1, 1, "#f4f4f4");
    m(12, 2, 1, 1, "#3a6ad0");
    for (let k = 3; k < 11; k += 2) m(k, 3, 1, 1, "#3a6ad0");
    m(5, 5, 4, 1, "#9aa0aa");
    if (Math.floor(t * 3) % 2) m(0, -1, 1, 1, "#ff3030");
    if (pl.banner) {
      const bx = pl.dir > 0 ? x - 6 - bw : x + 15 + 6;
      rect(g, pl.dir > 0 ? bx + bw : x + 15, y + 3, 6, 1, "#5a5a66");
      for (let k = 0; k < bw; k += 3) {
        const wv = Math.round(Math.sin(t * 6 + k * 0.4));
        rect(g, bx + k, y + wv, 3, 8, "#f4f0e0");
      }
      text(g, label, bx + 3, y + 2, "#d03a3a");
    }
  }
  // a blimp advertising mergers
  const yb = at(33.5, 0.8);
  if (yb > -14 && yb < H + 14) {
    const span = W + 80;
    const x = Math.floor((((t * 5 + 60) % span) + span) % span) - 40;
    for (let k = 0; k < 10; k++) {
      const half = Math.round(14 * Math.sqrt(1 - ((k - 4.5) / 5) ** 2));
      rect(g, x + 14 - half, yb + k, half * 2, 1, k > 6 ? "#9aa0aa" : "#c8ccd4");
    }
    rect(g, x - 2, yb + 1, 4, 3, "#9aa0aa");
    rect(g, x - 2, yb + 6, 4, 3, "#9aa0aa");
    rect(g, x + 11, yb + 10, 6, 2, "#5a5a66");
    text(g, "M&A", x + 9, yb + 3, "#d03a3a");
  }
}

export function drawSkyline(f: Frame, far: boolean) {
  const { g, W, H, camY, focusY, cx, A } = f;
  const p = far ? 0.6 : 1;
  const groundY = Math.round(focusY - (0 - camY) * p);
  if (groundY < -1100) return;
  for (const b of far ? A.far : A.near) {
    const x = cx + b.x;
    if (x > W || x + b.c.width < 0) continue;
    const y = groundY - b.c.height;
    if (y > H) continue;
    g.drawImage(b.c, x, y);
  }
}
