// The office interiors. Only the player's current floor is shown "cut open",
// so each zone's room is the reward for climbing that high.
// Coordinates inside each room are relative to its top-left corner.
// Rooms are 34px tall; the floor surface starts at y = h - 3.

import { G, hash, px, rect, sprite, text, textWidth, withHole } from "./core";

type Ctx = {
  g: G;
  r: (x: number, y: number, w: number, h: number, c: string) => void;
  p: (x: number, y: number, c: string) => void;
  txt: (s: string, x: number, y: number, c: string) => void;
  w: number;
  h: number;
  fl: number; // y of the floor surface
  t: number; // seconds, for animation
  floor: number;
  ox: number;
  oy: number;
};

export function drawRoom(g: G, floor: number, x: number, y: number, w: number, h: number, t: number) {
  const c: Ctx = {
    g,
    r: (rx, ry, rw, rh, col) => rect(g, x + rx, y + ry, rw, rh, col),
    p: (rx, ry, col) => px(g, x + rx, y + ry, col),
    txt: (s, rx, ry, col) => text(g, s, x + rx, y + ry, col),
    w,
    h,
    fl: h - 3,
    t,
    floor,
    ox: x,
    oy: y,
  };
  if (floor <= 0) return mailroom(c);
  const zone = Math.min(6, Math.floor(floor / 10));
  [internRoom, analystRoom, associateRoom, vpRoom, directorRoom, mdRoom, bossRoom][zone](c);
}

// Wall with a big window cut out of it (the real sky shows through the hole).
function windowWall(c: Ctx, wx: number, wy: number, ww: number, wh: number, paint: () => void) {
  withHole(c.g, c.ox, c.oy, c.w, c.h, c.ox + wx, c.oy + wy, ww, wh, paint);
}

function tube(c: Ctx, x: number, flickers: boolean) {
  const on = !(flickers && hash(c.floor, Math.floor(c.t * 9), x) < 0.22);
  c.r(x, 0, 16, 1, "#8a8a8a");
  c.r(x + 1, 1, 14, 1, on ? "#f2fff4" : "#9aa59c");
}

// ---------------- B1: the mailroom ----------------
function mailroom(c: Ctx) {
  const { r, p, txt, w, fl, t } = c;
  r(0, 0, c.w, c.h, "#4b4b55");
  for (let yy = 7, row = 0; yy < fl; yy += 5, row++) {
    r(0, yy, w, 1, "#42424b");
    for (let xx = (row % 2) * 6; xx < w; xx += 12) r(xx, yy, 1, 5, "#42424b");
  }
  r(0, fl, w, 3, "#34343b");
  r(0, fl, w, 1, "#2a2a30");
  // rusty pipes along the ceiling
  r(0, 1, w, 2, "#7a5a42");
  for (let xx = 8; xx < w; xx += 22) r(xx, 0, 2, 4, "#5a3f2c");
  r(0, 4, w, 1, "#5d6b78");
  // leaking pipe + puddle
  const drip = 5 + ((t * 14) % (fl - 5));
  p(31, drip, "#8ab0d0");
  r(27, fl, 9, 1, "#5a7088");
  // one bare bulb, swinging
  const bx = Math.round(w / 2 + Math.sin(t * 1.7) * 1.5);
  r(bx, 5, 1, 5, "#1a1a1a");
  r(bx - 1, 10, 3, 3, "#fff3a0");
  for (let dx = -12; dx <= 12; dx++)
    for (let dy = 14; dy < fl; dy += 1)
      if (Math.abs(dx) < (dy - 10) * 0.9 && (bx + dx + dy) % 3 === 0 && (dy + Math.abs(dx)) % 2 === 0)
        p(bx + dx, dy, "#5c5c66");
  // mail cubbies
  r(5, fl - 21, 32, 21, "#6a4a2a");
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 4; j++) {
      r(6 + i * 6, fl - 20 + j * 5, 5, 4, "#2a1d12");
      if (hash(i, j, 3) < 0.6) r(7 + i * 6, fl - 18 + j * 5, 3, 2, "#e8e4d8");
    }
  // sign
  r(42, 7, 35, 9, "#1d1d22");
  txt("MAILROOM", 44, 9, "#e0c060");
  // mail cart
  r(70, fl - 11, 16, 4, "#c9b98a");
  r(72, fl - 12, 3, 2, "#f4f0e0");
  r(78, fl - 13, 3, 3, "#f4f0e0");
  r(69, fl - 8, 18, 6, "#9aa0aa");
  r(70, fl - 2, 2, 2, "#1a1a1a");
  r(84, fl - 2, 2, 2, "#1a1a1a");
  // boxes
  r(w - 30, fl - 9, 26, 9, "#b08a55");
  r(w - 30, fl - 9, 26, 1, "#c9a46c");
  txt("UNPAID", w - 28, fl - 6, "#5a3a1a");
  r(w - 24, fl - 16, 13, 7, "#a47e4a");
  r(w - 19, fl - 16, 2, 7, "#d8c08a");
  // a rat commutes across the floor
  const cyc = (t * 16) % (w * 3);
  if (cyc < w + 8) {
    const rx = Math.floor(cyc) - 5;
    r(rx, fl - 2, 4, 2, "#7a7a82");
    p(rx + 4, fl - 2, "#ff9ab0");
    p(rx - 1, fl - 1, "#7a7a82");
    p(rx - 2, fl - 1, "#7a7a82");
  }
}

// ---------------- Floors 1-9: intern bullpen ----------------
function internRoom(c: Ctx) {
  const { r, p, txt, w, fl, t } = c;
  r(0, 0, w, c.h, "#cbbf95");
  r(0, fl - 6, w, 6, "#a89a6e");
  r(0, fl - 6, w, 1, "#8f8258");
  r(0, fl, w, 3, "#9c9a8a");
  for (let xx = 0; xx < w; xx += 4) r(xx + ((xx / 4) % 2) * 2, fl + 1, 2, 1, "#86847a");
  tube(c, 14, false);
  tube(c, 66, true);
  // folding desk + beige CRT
  r(6, fl - 9, 24, 2, "#8a7a5a");
  r(7, fl - 7, 1, 7, "#5a4e3a");
  r(28, fl - 7, 1, 7, "#5a4e3a");
  r(10, fl - 17, 10, 8, "#d8d0b8");
  r(11, fl - 16, 8, 5, "#2b4a8a");
  if (Math.floor(t * 2) % 2) p(12, fl - 13, "#ffffff");
  r(22, fl - 10, 6, 1, "#e0d8c0");
  // plastic chair
  r(31, fl - 6, 6, 1, "#4a6a9a");
  r(36, fl - 12, 1, 6, "#4a6a9a");
  r(32, fl - 5, 1, 5, "#333333");
  r(35, fl - 5, 1, 5, "#333333");
  // water cooler
  r(44, fl - 11, 7, 11, "#e6e6e6");
  r(44, fl - 11, 7, 1, "#bdbdbd");
  r(45, fl - 18, 5, 7, "#7ec8f0");
  r(46, fl - 19, 3, 1, "#5aa8d8");
  r(51, fl - 8, 1, 1, "#4060c0");
  if ((t * 1.3) % 3 < 0.5) p(47, fl - 12 - Math.floor(((t * 1.3) % 3) * 10), "#e8f8ff");
  // corkboard
  r(56, 7, 20, 12, "#6a4a2a");
  r(57, 8, 18, 10, "#b08850");
  r(58, 9, 4, 4, "#f8e86a");
  r(64, 10, 4, 4, "#f8a0c8");
  r(70, 9, 4, 4, "#a8e8a0");
  r(60, 14, 4, 3, "#f8e86a");
  // motivational poster
  r(81, 2, 35, 15, "#1f3f66");
  r(82, 3, 33, 13, "#2f5d8c");
  txt("HANG", 83, 4, "#ffffff");
  txt("IN THERE", 83, 10, "#ffffff");
  // jammed printer
  r(86, fl - 6, 14, 6, "#7a7a7a");
  r(87, fl - 12, 12, 6, "#d0d0d0");
  r(89, fl - 14, 6, 2, "#ffffff");
  p(97, fl - 10, Math.floor(t * 3) % 2 ? "#ff3030" : "#601010");
  // the sad plant
  r(w - 9, fl - 4, 5, 4, "#b0603a");
  for (let k = 5; k <= 8; k++) p(w - 7, fl - k, "#7a6a3a");
  p(w - 6, fl - 9, "#8a7a3a");
  p(w - 5, fl - 8, "#8a7a3a");
  p(w - 4, fl - 7, "#9a8a40");
}

// ---------------- Floors 10-19: analyst cubicle farm ----------------
function analystRoom(c: Ctx) {
  const { r, p, txt, w, fl, t, floor } = c;
  r(0, 0, w, c.h, "#6d7790");
  r(0, 0, w, 2, "#4e566a");
  r(0, fl, w, 3, "#3f4555");
  for (let xx = 0; xx < w; xx += 3) p(xx, fl + 1 + (xx % 2), "#363b49");
  tube(c, 6, false);
  tube(c, 50, true);
  tube(c, 94, false);
  // it's always 2:47 AM
  const cx = Math.floor(w / 2) - 14;
  r(cx, 3, 27, 9, "#141418");
  txt("2:47AM", cx + 2, 5, Math.floor(t) % 2 ? "#ff4b3a" : "#c0392b");
  // whiteboard
  r(w - 34, 3, 30, 9, "#9a9a9a");
  r(w - 33, 4, 28, 7, "#f4f4f4");
  txt("DUE 9AM", w - 32, 5, "#d02a2a");
  // three cubicles
  const cw = Math.floor((w - 4) / 3);
  for (let i = 0; i < 3; i++) {
    const x0 = 2 + i * cw;
    r(x0, fl - 16, cw - 2, 16, "#58607a");
    r(x0, fl - 16, cw - 2, 1, "#9aa2b8");
    r(x0, fl - 16, 1, 16, "#8a92a8");
    r(x0 + cw - 3, fl - 16, 1, 16, "#8a92a8");
    // desk
    r(x0 + 2, fl - 8, cw - 6, 2, "#c9c0a8");
    r(x0 + cw - 9, fl - 6, 5, 6, "#8a8270");
    // monitors full of spreadsheets
    const mons = i === 1 ? 3 : 2;
    for (let m = 0; m < mons; m++) {
      const mx = x0 + 3 + m * 8;
      r(mx, fl - 15, 7, 6, "#1b1b22");
      r(mx + 1, fl - 14, 5, 4, "#1f7a3d");
      p(mx + 2, fl - 13, "#5fd38a");
      p(mx + 4, fl - 12, "#5fd38a");
      p(mx + 2, fl - 11, "#5fd38a");
      if (hash(floor, i * 3 + m, Math.floor(t * 3)) < 0.35) p(mx + 3 + (m % 2), fl - 13, "#ffffff");
      p(mx + 3, fl - 9, "#333333");
    }
    // paper stack
    const ps = x0 + cw - 11;
    for (let k = 0; k < 2 + i; k++) r(ps, fl - 9 - k, 5, 1, k % 2 ? "#ffffff" : "#dcdcdc");
    // coffee cups everywhere
    for (let k = 0; k <= i; k++) {
      const cupx = x0 + 3 + mons * 8 + k * 3;
      if (cupx + 2 >= ps) break;
      r(cupx, fl - 11, 2, 3, "#f4f4f4");
      p(cupx, fl - 11, "#6a3a1a");
    }
  }
  // an analyst asleep at their desk
  const sx = 2 + 12;
  r(sx, fl - 11, 4, 3, "#2a1a10");
  r(sx + 1, fl - 10, 3, 2, "#e8b890");
  const zt = (t * 5) % 9;
  txt("Z", sx + 5 + Math.floor(zt / 3), fl - 15 - Math.floor(zt), "#d0d8ff");
  // sleeping bag under desk 2, pizza box under desk 3
  r(2 + cw + 4, fl - 3, 14, 3, "#3f6b3a");
  r(2 + cw + 4, fl - 3, 4, 2, "#e8e8e8");
  r(2 + cw * 2 + 6, fl - 2, 9, 2, "#c89050");
  r(2 + cw * 2 + 6, fl - 2, 9, 1, "#e0b070");
}

// ---------------- Floors 20-29: associate row ----------------
function associateRoom(c: Ctx) {
  const { r, p, txt, w, fl, t } = c;
  const wy = 4;
  const wh = fl - 12;
  windowWall(c, 4, wy, w - 8, wh, () => r(0, 0, w, c.h, "#2a3550"));
  r(0, 0, w, 3, "#1a2235");
  for (let xx = 10; xx < w; xx += 24) r(xx, 2, 3, 1, "#fff2c0");
  // window frame + mullions + glass glints
  r(4, wy - 1, w - 8, 1, "#1a2235");
  r(4, wy + wh, w - 8, 1, "#3a4a6a");
  for (let xx = 4; xx <= w - 4; xx += 17) {
    r(xx, wy, 1, wh, "#1a2235");
    for (let k = 0; k < 4; k++) p(xx + 4 + k, wy + 6 - k, "#d8e8ff");
  }
  r(0, fl, w, 3, "#3a5a8c");
  r(0, fl, w, 1, "#4a6a9c");
  // white modern desk with dual monitors
  r(8, fl - 10, 34, 2, "#e8e8e8");
  r(9, fl - 8, 1, 8, "#a0a0a8");
  r(40, fl - 8, 1, 8, "#a0a0a8");
  r(13, fl - 18, 9, 7, "#111111");
  r(14, fl - 17, 7, 5, "#3a7ad8");
  r(24, fl - 18, 9, 7, "#111111");
  r(25, fl - 17, 7, 5, "#1f7a3d");
  p(26, fl - 16, "#5fd38a");
  p(28, fl - 15, "#5fd38a");
  if (Math.floor(t * 4) % 3 === 0) p(30, fl - 16, "#ffffff");
  p(17, fl - 11, "#555555");
  p(28, fl - 11, "#555555");
  // desk lamp
  r(37, fl - 16, 1, 6, "#c0c0c0");
  r(35, fl - 17, 4, 1, "#c0c0c0");
  p(36, fl - 16, "#fff2a0");
  // the pitch book, version 47
  const cols = ["#7a1f2a", "#1f3a6a", "#2a5a3a"];
  for (let k = 0; k < 7; k++) r(45, fl - 2 - k * 2, 14, 2, cols[k % 3]);
  r(46, fl - 10, 12, 7, "#f4f0e0");
  txt("V47", 47, fl - 9, "#1a1a1a");
  // healthy plant
  r(63, fl - 4, 5, 4, "#d8d8d8");
  for (let k = 0; k < 8; k++) p(63 + (k % 5), fl - 5 - ((k * 3) % 7), k % 2 ? "#3fa34d" : "#2f8a3d");
  // espresso machine (with steam)
  r(71, fl - 7, 12, 7, "#3a2a1a");
  r(73, fl - 14, 8, 7, "#b8bec8");
  r(74, fl - 12, 6, 3, "#5a5f68");
  p(76, fl - 8, "#ffffff");
  for (let k = 0; k < 3; k++) {
    const sy = fl - 15 - ((t * 6 + k * 3) % 8);
    p(76 + ((k + Math.floor(t * 3)) % 2), sy, "#e0e6f0");
  }
  // bookshelf
  if (w > 96) {
    r(w - 24, fl - 20, 20, 20, "#5a3a22");
    for (const sy of [fl - 19, fl - 13, fl - 7])
      for (let k = 0; k < 8; k++) r(w - 23 + k * 2, sy, 2, 5, ["#7a1f2a", "#1f3a6a", "#2a5a3a", "#c9a46c"][(k + sy) % 4]);
  }
}

// ---------------- Floors 30-39: VP suites ----------------
function vpRoom(c: Ctx) {
  const { r, p, txt, w, fl, t } = c;
  const wx = 34;
  const wy = 4;
  const ww = w - 38;
  const wh = fl - 14;
  windowWall(c, wx, wy, ww, wh, () => {
    r(0, 0, w, c.h, "#6b3f24");
    for (let xx = 0; xx < w; xx += 6) r(xx, 0, 1, fl, "#5a3420");
  });
  r(wx - 1, wy - 1, ww + 2, 1, "#3a2414");
  r(wx - 1, wy + wh, ww + 2, 2, "#3a2414");
  r(wx - 1, wy, 1, wh, "#3a2414");
  r(wx + ww, wy, 1, wh, "#3a2414");
  for (let xx = wx + 16; xx < wx + ww; xx += 16) r(xx, wy, 1, wh, "#3a2414");
  // wood floor + red rug
  r(0, fl, w, 3, "#4a2a16");
  r(28, fl, 50, 2, "#7a1f2a");
  r(28, fl, 50, 1, "#a8323e");
  for (let xx = 0; xx < 50; xx += 2) p(28 + xx, fl + 2, "#d9a933");
  // shelf of deal toys (lucite cubes from closed deals)
  r(3, 8, 24, 1, "#3a2414");
  r(3, 16, 24, 1, "#3a2414");
  for (const [cx, cy, s] of [[4, 4, 4], [10, 5, 3], [20, 12, 4]] as const) {
    r(cx, cy, s, s, "#bfeff5");
    p(cx + 1, cy + 1, "#d9a933");
  }
  r(15, 4, 4, 2, "#e0b23c");
  r(16, 6, 2, 1, "#e0b23c");
  r(15, 7, 4, 1, "#e0b23c");
  r(5, 12, 3, 4, "#c88a2a");
  p(6, 11, "#d8d8d8");
  r(11, 11, 2, 5, "#2a4a8a");
  r(13, 12, 2, 4, "#8a2a2a");
  r(15, 11, 2, 5, "#2a6a3a");
  // big leather chair behind the desk
  r(54, fl - 23, 10, 13, "#5a1a1a");
  r(55, fl - 24, 8, 1, "#6a2222");
  for (let k = 0; k < 3; k++) p(56 + k * 3, fl - 20, "#3a0a0a");
  // executive desk
  r(40, fl - 10, 40, 2, "#8a5a32");
  r(41, fl - 8, 38, 8, "#6b4226");
  r(42, fl - 5, 36, 1, "#5a3420");
  p(50, fl - 4, "#d9a933");
  p(70, fl - 4, "#d9a933");
  r(66, fl - 18, 10, 7, "#111111");
  r(67, fl - 17, 8, 5, "#2a5aa8");
  p(71, fl - 11, "#333333");
  r(43, fl - 17, 11, 7, "#d9a933");
  txt("VP", 45, fl - 16, "#3a2414");
  r(57, fl - 12, 4, 2, "#1a1a1a");
  // putting green, ball rolling toward the cup forever
  r(82, fl, w - 84, 1, "#3fa34d");
  p(w - 5, fl, "#0b0a14");
  r(w - 5, fl - 7, 1, 7, "#e8e8e8");
  r(w - 4, fl - 7, 3, 2, "#e03a3a");
  p(83 + Math.floor((t * 6) % Math.max(1, w - 89)), fl - 1, "#ffffff");
}

// ---------------- Floors 40-49: director's cloud lounge ----------------
function directorRoom(c: Ctx) {
  const { r, p, w, fl, t, floor } = c;
  const wy = 5;
  const wh = fl - 10;
  windowWall(c, 4, wy, w - 8, wh, () => r(0, 0, w, c.h, "#efe6d2"));
  r(0, 2, w, 1, "#d9a933");
  r(4, wy - 1, w - 8, 1, "#d9a933");
  r(4, wy + wh, w - 8, 1, "#d9a933");
  for (let xx = 4; xx <= w - 4; xx += 18) r(xx, wy, 1, wh, "#d9a933");
  // marble floor
  r(0, fl, w, 3, "#f2f2f4");
  for (let xx = 0; xx < w; xx += 7) {
    p(xx, fl + 1, "#c8c8cc");
    p(xx + 1, fl + 2, "#c8c8cc");
  }
  // gold chandelier
  const cx = Math.floor(w / 2);
  r(cx, 0, 1, 3, "#d9a933");
  r(cx - 4, 3, 9, 1, "#d9a933");
  for (let k = -4; k <= 4; k += 2)
    p(cx + k, 4, hash(floor, k, Math.floor(t * 4)) < 0.25 ? "#ffffff" : "#bfeff5");
  // teal sofa
  r(5, fl - 10, 24, 4, "#2f8a8a");
  r(4, fl - 6, 26, 3, "#3aa0a0");
  r(4, fl - 9, 3, 6, "#257070");
  r(27, fl - 9, 3, 6, "#257070");
  r(9, fl - 9, 6, 2, "#48b8b8");
  r(17, fl - 9, 6, 2, "#48b8b8");
  r(5, fl - 3, 1, 3, "#3a2414");
  r(28, fl - 3, 1, 3, "#3a2414");
  // glass coffee table with champagne on ice
  r(36, fl - 6, 16, 1, "#bfeff5");
  r(37, fl - 5, 1, 5, "#d9a933");
  r(50, fl - 5, 1, 5, "#d9a933");
  r(40, fl - 11, 2, 5, "#2a5a2a");
  p(40, fl - 12, "#d9a933");
  for (const gx of [45, 48]) {
    p(gx, fl - 9, "#e8f8ff");
    p(gx, fl - 8, "#e0b23c");
    p(gx, fl - 7, "#e8f8ff");
  }
  // spinning globe
  const gx = w - 22;
  const gy = fl - 11;
  const rot = Math.floor(t * 3);
  for (let dy = -4; dy <= 4; dy++)
    for (let dx = -4; dx <= 4; dx++)
      if (dx * dx + dy * dy <= 16)
        p(gx + dx, gy + dy, hash((((dx + rot) % 12) + 12) % 12, dy, 7) < 0.4 ? "#3f8a3a" : "#2a62b8");
  r(gx, fl - 6, 1, 3, "#a07a1a");
  r(gx - 2, fl - 3, 5, 3, "#a07a1a");
  // abstract gold sculpture
  r(w - 13 + 2, fl - 7, 8, 7, "#f2f2f4");
  r(w - 11, fl - 15, 2, 8, "#e0b23c");
  r(w - 7, fl - 15, 2, 8, "#e0b23c");
  r(w - 11, fl - 16, 6, 2, "#ffe07a");
}

// ---------------- Floors 50-59: MD office above the atmosphere ----------------
function mdRoom(c: Ctx) {
  const { r, p, txt, w, fl, t } = c;
  const wy = 4;
  const wh = fl - 11;
  windowWall(c, 4, wy, w - 8, wh, () => {
    r(0, 0, w, c.h, "#3a1e14");
    for (let xx = 2; xx < w; xx += 5) r(xx, 0, 1, c.h, "#4e2a1c");
  });
  r(4, wy - 1, w - 8, 1, "#c9962e");
  r(4, wy + wh, w - 8, 2, "#c9962e");
  r(4, wy, 1, wh, "#c9962e");
  r(w - 5, wy, 1, wh, "#c9962e");
  r(Math.floor(w / 2), wy, 1, wh, "#c9962e");
  // black marble, gold inlay
  r(0, fl, w, 3, "#15151c");
  r(0, fl, w, 1, "#c9962e");
  // pyramid of deal toys
  const cubes = [[3, 4], [7, 4], [11, 4], [5, 8], [9, 8], [7, 12]];
  for (const [cx, cy] of cubes) {
    r(cx, fl - cy, 4, 4, "#bfeff5");
    p(cx + 1, fl - cy + 1, "#ffffff");
    p(cx + 2, fl - cy + 2, hash(cx, cy) < 0.5 ? "#e0b23c" : "#d03a3a");
  }
  // throne-like chair
  const dx = Math.floor(w / 2) - 18;
  r(dx + 12, fl - 25, 12, 14, "#141414");
  for (let k = 0; k < 12; k += 2) {
    p(dx + 12 + k, fl - 25, "#e0b23c");
    p(dx + 12 + k, fl - 12, "#e0b23c");
  }
  r(dx + 15, fl - 26, 6, 1, "#e0b23c");
  // massive desk with a gold $ on the front
  r(dx, fl - 11, 36, 2, "#2a1408");
  r(dx, fl - 11, 36, 1, "#e0b23c");
  r(dx + 1, fl - 9, 34, 9, "#1e0f06");
  txt("$", dx + 16, fl - 7, "#e0b23c");
  // cigar, smouldering
  r(dx + 28, fl - 12, 4, 1, "#8a8a8a");
  r(dx + 29, fl - 13, 3, 1, "#6a3a1a");
  p(dx + 32, fl - 13, Math.floor(t * 2) % 2 ? "#ff6a2a" : "#c0401a");
  for (let k = 0; k < 3; k++) {
    const sy = fl - 15 - ((t * 5 + k * 3) % 9);
    p(dx + 32 + Math.round(Math.sin(t * 2 + k)), sy, "#9a9aa8");
  }
  // aquarium with a very expensive fish
  const ax = w - 22;
  r(ax, fl - 5, 18, 5, "#2a1408");
  r(ax, fl - 18, 18, 13, "#c9962e");
  r(ax + 1, fl - 16, 16, 10, "#2a6ab0");
  r(ax + 1, fl - 17, 16, 1, "#5a9ad8");
  r(ax + 1, fl - 7, 16, 1, "#d8c080");
  const fx = ax + 2 + Math.floor((Math.sin(t * 0.8) * 0.5 + 0.5) * 11);
  r(fx, fl - 12, 3, 2, "#ff8a2a");
  p(Math.sin(t * 0.8 + 0.1) > Math.sin(t * 0.8) ? fx + 2 : fx, fl - 12, "#1a1a1a");
  const f2 = ax + 2 + Math.floor((Math.sin(t * 0.6 + 2) * 0.5 + 0.5) * 12);
  r(f2, fl - 9, 2, 1, "#ffe07a");
  p(ax + 4, fl - 10 - Math.floor((t * 4) % 6), "#bfe8ff");
}

// ---------------- Floors 60-70: the penthouse in space ----------------
const BULL = [
  "y.............",
  "yy............",
  ".gggg.........",
  "gegggggggggg..",
  "gggggggggggggg",
  "..ggggggggggdd",
  "..g.g....g.g..",
  "..d.d....d.d..",
];
const SUIT = [".www..", "wyyyw.", "wyyyw.", ".www..", "wwwwww", "wwrwww", "wwwwww", ".ww.ww", ".ww.ww", ".dd.dd"];

function bossRoom(c: Ctx) {
  const { r, p, txt, w, fl, t, floor, g, ox, oy } = c;
  const top = floor >= 70;
  windowWall(c, 3, 3, w - 6, fl - 6, () => r(0, 0, w, c.h, "#2a1240"));
  r(0, 0, w, 3, "#e0b23c");
  r(0, 2, w, 1, "#a07a1a");
  // gold pillars
  for (const x of [3, w - 6]) {
    r(x, 3, 3, fl - 3, "#e0b23c");
    r(x, 3, 1, fl - 3, "#ffe07a");
    r(x - 1, 3, 5, 2, "#ffe07a");
  }
  // purple velvet floor
  r(0, fl, w, 3, "#4a1f6a");
  for (let xx = 1; xx < w; xx += 4) p(xx, fl + 1, "#e0b23c");
  const cx = Math.floor(w / 2);
  // spotlight on the throne (top floor only)
  if (top)
    for (let yy = 4; yy < fl; yy++) {
      const half = Math.floor((yy - 3) / 2);
      for (let dx = -half; dx <= half; dx++) if (((cx + dx) & 1) === (yy & 1) && (yy & 2)) p(cx + dx, yy, "#6a4a9a");
    }
  // neon sign hanging in the window
  const flick = hash(floor, Math.floor(t * 6)) < 0.08;
  if (top) {
    const s = "CORNER OFFICE";
    txt(s, cx - Math.floor(textWidth(s) / 2), 4, flick ? "#a07a1a" : "#ffe07a");
  } else {
    txt("BONUS", cx - 9, 6, flick ? "#7a2a6a" : "#ff4fd8");
  }
  // golden bull on a marble plinth
  r(8, fl - 5, 15, 5, "#f2f2f4");
  r(8, fl - 5, 15, 1, "#c8c8cc");
  sprite(g, ox + 8, oy + fl - 13, BULL, { y: "#fff2c0", g: "#e0b23c", e: "#3a2414", d: "#a07a1a" });
  // throne
  r(cx - 5, fl - 17, 10, 12, "#e0b23c");
  r(cx - 4, fl - 16, 8, 10, "#6a2a9a");
  r(cx - 6, fl - 6, 12, 2, "#e0b23c");
  r(cx - 6, fl - 4, 1, 4, "#a07a1a");
  r(cx + 5, fl - 4, 1, 4, "#a07a1a");
  r(cx - 2, fl - 19, 5, 2, "#ffe07a");
  for (const k of [-2, 0, 2]) p(cx + k, fl - 20, "#ffe07a");
  if (top) {
    // velvet ropes
    for (const k of [-12, 12]) r(cx + k, fl - 6, 1, 6, "#e0b23c");
    for (let k = -11; k <= 11; k++) p(cx + k, fl - 5 + (Math.abs(k) < 8 ? 1 : 0) + (Math.abs(k) < 4 ? 1 : 0), "#c0203a");
  }
  // champagne tower
  const bx = w - 32;
  r(bx, fl - 4, 17, 1, "#e8e8e8");
  r(bx + 1, fl - 3, 1, 3, "#a0a0a8");
  r(bx + 15, fl - 3, 1, 3, "#a0a0a8");
  for (let row = 0; row < 4; row++)
    for (let i = 0; i < 4 - row; i++) {
      const gx = bx + 1 + row * 2 + i * 4;
      const gy = fl - 8 - row * 3;
      r(gx, gy, 3, 2, "#e8f8ff");
      p(gx + 1, gy, "#ffd25a");
      p(gx + 1, gy + 2, "#e8f8ff");
      if (hash(row, i, Math.floor(t * 5)) < 0.15) p(gx + 1, gy - 1, "#ffffff");
    }
  // spacesuit for the commute
  if (w > 70) {
    r(w - 11, fl - 1, 1, 1, "#a0a0a8");
    sprite(g, ox + w - 14, oy + fl - 11, SUIT, { w: "#f0f0f0", y: "#e0b23c", r: "#d03030", d: "#8a8a96" });
  }
}
