// The outside of the tower: facades for each zone, setback ledges, the spire,
// the elevator mast, and the street at the bottom.

import { FH, G, hash, MAST_L, MAST_R, px, rect, sprite, text, textWidth, TOWER_W, zoneOf } from "./core";

// Facade of one floor. (x, y) is the top-left of the floor block; it's FH tall,
// with the 2px floor slab at the bottom.
export function drawFacade(g: G, f: number, x: number, y: number, w: number, t: number) {
  const z = zoneOf(f);
  const r = (rx: number, ry: number, rw: number, rh: number, c: string) => rect(g, x + rx, y + ry, rw, rh, c);
  const p = (rx: number, ry: number, c: string) => px(g, x + rx, y + ry, c);

  if (f <= 0) {
    // basement foundation (underground)
    r(0, 0, w, FH, "#5c5c66");
    for (let k = 5; k < FH; k += 6) r(0, k, w, 1, "#50505a");
    r(10, 12, 10, 5, "#2a2a30");
    for (let k = 11; k < 20; k += 2) r(k, 12, 1, 5, "#5c5c66");
    return;
  }

  switch (z) {
    case 0: {
      // brick, cheap fluorescent windows
      r(0, 0, w, 34, "#8c4a3a");
      for (let row = 0; row < 9; row++) {
        r(0, row * 4 + 3, w, 1, "#6e3628");
        for (let xx = (row % 2) * 4; xx < w; xx += 8) p(xx, row * 4 + 1, "#7a3e30");
      }
      const slot = w / 4;
      for (let i = 0; i < 4; i++) {
        if (f === 1 && (i === 1 || i === 2)) continue;
        const wx = Math.floor(i * slot + slot / 2 - 6);
        r(wx - 1, 7, 14, 16, "#d9cfb8");
        const lit = hash(f, i) < 0.7;
        r(wx, 8, 12, 14, lit ? "#e8f6d8" : "#3a4a5a");
        if (lit) r(wx, 8, 12, 2, "#ffffff");
        r(wx + 6, 8, 1, 14, "#d9cfb8");
        r(wx - 2, 23, 16, 1, "#b8ad96");
      }
      if (f === 1) {
        // the front door
        const cx = Math.floor(w / 2);
        r(cx - 26, 1, 52, 9, "#1a1a1a");
        text(g, "CORNER & CO.", x + cx - 24, y + 3, "#e0b23c");
        r(cx - 14, 11, 28, 3, "#1f3a5f");
        for (let k = 0; k < 28; k += 4) r(cx - 14 + k, 11, 2, 3, "#e8e8e8");
        r(cx - 10, 14, 20, 20, "#1a1a1a");
        r(cx - 9, 15, 8, 19, "#7ab0d0");
        r(cx + 1, 15, 8, 19, "#7ab0d0");
        p(cx - 2, 24, "#e0b23c");
        p(cx + 2, 24, "#e0b23c");
      }
      r(0, 34, w, 2, "#5a2a20");
      break;
    }
    case 1: {
      // concrete grid. Every light is on. Analysts never go home.
      r(0, 0, w, 34, "#9aa0ab");
      r(0, 0, w, 5, "#868c98");
      r(0, 28, w, 6, "#868c98");
      let i = 0;
      for (let wx = 3; wx + 6 <= w - 2; wx += 8, i++) {
        const lit = hash(f, i) < 0.88 || hash(f, i, Math.floor(t / 4)) < 0.2;
        r(wx, 7, 6, 19, lit ? "#fff6c9" : "#2e3a4c");
        r(wx, 7, 6, 1, "#5a606c");
        if (lit && hash(f, i, 9) < 0.25) r(wx + 2, 20, 2, 6, "#3a3a4a"); // someone at a desk
      }
      r(0, 34, w, 2, "#6a707c");
      break;
    }
    case 2: {
      // blue glass curtain wall
      r(0, 0, w, 34, "#3d6fb6");
      for (let d = 0; d < 28; d++) {
        p((d + f * 13) % w, 27 - d, "#7fb2ea");
        p((d + f * 13 + 3) % w, 27 - d, "#5a92d4");
      }
      let i = 0;
      for (let xx = 0; xx < w; xx += 8, i++) {
        if (hash(f, i) < 0.22) r(xx + 2, 8, 5, 12, "#ffe9a6");
        r(xx, 0, 1, 28, "#2a3e5c");
      }
      r(0, 28, w, 6, "#22324d");
      r(0, 34, w, 2, "#1a2640");
      break;
    }
    case 3: {
      // dark teal glass, steel frame
      r(0, 0, w, 34, "#24525e");
      let i = 0;
      for (let xx = 0; xx < w; xx += 12, i++) {
        if (hash(f, i) < 0.28) r(xx + 3, 7, 8, 17, "#ffd88a");
        else for (let d = 0; d < 6; d++) p(xx + 4 + d, 18 - d, "#3a7a88");
        r(xx, 0, 2, 34, "#8aa1a8");
      }
      r(0, 4, w, 1, "#8aa1a8");
      r(0, 26, w, 8, "#183a44");
      r(0, 34, w, 1, "#b8c8cc");
      r(0, 35, w, 1, "#5a7078");
      break;
    }
    case 4: {
      // white limestone with arched windows and gold trim
      r(0, 0, w, 34, "#e6e0d2");
      r(0, 2, w, 1, "#d9a933");
      const n = Math.floor(w / 16);
      const gap = (w - n * 10) / (n + 1);
      for (let i = 0; i < n; i++) {
        const wx = Math.floor(gap + i * (10 + gap));
        r(wx, 9, 10, 20, "#c8bfa8");
        const lit = hash(f, i) < 0.3;
        const glass = lit ? "#ffe2a0" : "#6a8fb5";
        r(wx + 1, 10, 8, 18, glass);
        r(wx + 2, 8, 6, 2, "#c8bfa8");
        r(wx + 3, 9, 4, 1, glass);
        if (!lit) p(wx + 2, 12, "#a8c4e0");
      }
      r(0, 31, w, 1, "#d0c8b4");
      r(0, 34, w, 2, "#c8bfa8");
      break;
    }
    case 5: {
      // black glass with gold pinstripes
      r(0, 0, w, 34, "#161625");
      let i = 0;
      for (let xx = 2; xx < w; xx += 6, i++) {
        r(xx, 0, 1, 34, i % 3 === 0 ? "#c9962e" : "#3a2e1c");
        if (hash(f, i) < 0.14) r(xx + 2, 10, 3, 12, "#ffd27a");
      }
      for (let d = 0; d < 10; d++) p((f * 17 + d) % w, 20 - d, "#2a2a44");
      r(0, 34, w, 1, "#e0b23c");
      r(0, 35, w, 1, "#6a4a12");
      break;
    }
    default: {
      // gold plating with porthole windows and blinking neon trim
      r(0, 0, w, 34, "#c99a2e");
      r(0, 0, w, 1, "#ffe07a");
      for (let xx = 0; xx < w; xx += 10) r(xx, 0, 1, 34, "#a07a1a");
      const widths = [4, 6, 8, 8, 8, 8, 6, 4];
      for (let wx = 4; wx + 10 <= w; wx += 16) {
        for (let k = 0; k < 10; k++) {
          const ww = k === 0 || k === 9 ? 6 : 10;
          r(wx + (10 - ww) / 2, 11 + k, ww, 1, "#ffe07a");
        }
        widths.forEach((ww, k) => r(wx + 1 + (8 - ww) / 2, 12 + k, ww, 1, "#3a2266"));
        if (hash(f, wx) < 0.5) p(wx + 3, 14, "#ffffff");
        p(wx + 6, 17, "#8a6ac8");
      }
      r(0, 33, w, 1, Math.floor(t * 2 + f) % 2 ? "#5ff6ff" : "#2a8a9a");
      r(0, 34, w, 2, "#7a5a12");
    }
  }
}

// Ledge where the tower steps in at a promotion. yb = screen y of the old zone's roof.
export function drawLedge(g: G, z: number, cx: number, yb: number, t: number) {
  const wl = TOWER_W[z - 1];
  const xl = cx - wl / 2;
  const cornice = ["#6e3628", "#6a707c", "#22324d", "#5a7078", "#d9a933", "#e0b23c"][z - 1];
  rect(g, xl - 1, yb - 2, wl + 2, 2, cornice);
  rect(g, xl - 1, yb, wl + 2, 1, "#0b0a1466");
  for (const ox of [xl, xl + wl - 4]) {
    switch (z) {
      case 1: // water tower
        rect(g, ox, yb - 4, 1, 2, "#3a2414");
        rect(g, ox + 3, yb - 4, 1, 2, "#3a2414");
        rect(g, ox, yb - 9, 4, 5, "#8a5a3a");
        rect(g, ox + 1, yb - 10, 2, 1, "#6a4028");
        break;
      case 2: // AC unit
        rect(g, ox, yb - 5, 4, 3, "#b8bec8");
        px(g, ox + 1, yb - 4, "#5a5f68");
        break;
      case 3: // antenna with a blinking light
        rect(g, ox + 1, yb - 10, 1, 8, "#5a5a66");
        px(g, ox + 1, yb - 11, Math.floor(t * 1.5) % 2 ? "#ff3030" : "#5a1010");
        break;
      case 4: // gargoyle
        sprite(g, ox, yb - 6, ["g..g", "gggg", ".gg.", "gggg"], { g: "#8a8a96" });
        break;
      case 5: // gold obelisk
        rect(g, ox + 1, yb - 9, 2, 7, "#e0b23c");
        px(g, ox + 1, yb - 10, "#ffe07a");
        break;
      default: // gold orb
        rect(g, ox, yb - 6, 4, 4, "#ffe07a");
        px(g, ox + 1, yb - 5, "#ffffff");
        rect(g, ox + 1, yb - 2, 2, 1, "#a07a1a");
    }
  }
}

// The roof above floor 70: a glass dome and a ridiculous gold spire.
export function drawSpire(g: G, cx: number, roofY: number, t: number) {
  rect(g, cx - 42, roofY - 2, 84, 2, "#ffe07a");
  // glass dome
  for (let dy = 0; dy < 18; dy++) {
    const half = Math.round(32 * Math.sqrt(1 - (dy / 18) ** 2));
    const y = roofY - 3 - dy;
    rect(g, cx - half, y, half * 2, 1, "#3a2a6a");
    px(g, cx - half, y, "#e0b23c");
    px(g, cx + half - 1, y, "#e0b23c");
    if (dy > 2 && dy < 12) px(g, cx - half + 4 + Math.floor(dy / 3), y, "#9a8ad8");
  }
  for (const k of [-16, 0, 16]) for (let dy = 0; dy < 16; dy++) if (Math.abs(k) < 30 - dy) px(g, cx + k, roofY - 3 - dy, "#e0b23c");
  if (Math.floor(t * 3) % 4 === 0) px(g, cx + 8, roofY - 10, "#ffffff");
  // stepped gold tiers
  let y = roofY - 21;
  const tiers: [number, number][] = [[24, 10], [16, 12], [10, 14], [4, 18]];
  for (const [w, h] of tiers) {
    y -= h;
    rect(g, cx - w / 2, y, w, h, "#e0b23c");
    rect(g, cx - w / 2, y, 1, h, "#ffe07a");
    rect(g, cx + w / 2 - 1, y, 1, h, "#a07a1a");
    for (let k = y + 3; k < y + h; k += 4) rect(g, cx - w / 2, k, w, 1, "#c99a2e");
  }
  // flag with a $ on it
  rect(g, cx + 12, roofY - 41, 1, 10, "#d8d8d8");
  const wave = Math.floor(t * 4) % 2;
  rect(g, cx + 13, roofY - 41 + wave, 7, 6, "#1a7a3a");
  text(g, "$", cx + 15, roofY - 41 + wave, "#ffe07a");
  // needle + beacon
  rect(g, cx, y - 30, 1, 30, "#ffe07a");
  const on = Math.floor(t * 1.5) % 2 === 0;
  rect(g, cx - 1, y - 33, 3, 3, on ? "#ff3a3a" : "#ffffff");
  if (on) {
    px(g, cx - 2, y - 32, "#ff3a3a88");
    px(g, cx + 2, y - 32, "#ff3a3a88");
  }
}

// The outdoor elevator mast and the car with the player inside.
const PLAYER = [".hhh.", ".hss.", ".sss.", "nwrwn", "nnrnn", "nnnnn", "nnnnn", ".n.n.", ".n.n.", ".k.k."];

export function drawMast(
  g: G,
  cx: number,
  H: number,
  topY: number,
  bottomY: number,
  bracingOffset: number,
) {
  const x1 = cx + MAST_L;
  const x2 = cx + MAST_R;
  const y0 = Math.max(-2, topY);
  const y1 = Math.min(H + 2, bottomY);
  if (y1 <= y0) return;
  rect(g, x1, y0, 1, y1 - y0, "#2a2a3a");
  rect(g, x2, y0, 1, y1 - y0, "#2a2a3a");
  // zig-zag bracing every 12px
  const start = y0 - ((((y0 - bracingOffset) % 12) + 12) % 12);
  for (let yy = start; yy < y1; yy += 12) {
    const flipSeg = ((((yy - bracingOffset) / 12) % 2) + 2) % 2 === 1;
    for (let i = 0; i < 12; i++) {
      const xx = flipSeg ? x2 - 1 - Math.floor((i * 10) / 12) : x1 + 1 + Math.floor((i * 10) / 12);
      if (yy + i >= y0 && yy + i < y1) px(g, xx, yy + i, "#45455a");
    }
  }
  if (topY > -6) {
    rect(g, x1 - 1, topY - 3, MAST_R - MAST_L + 3, 3, "#e0b23c");
    px(g, x1 + 5, topY - 2, "#a07a1a");
  }
}

export function drawCar(g: G, cx: number, carY: number, moving: boolean, t: number) {
  const x = cx + MAST_L + 1;
  // cable up to the top of the mast
  rect(g, x + 4, -2, 1, carY + 1, "#1a1a2a");
  rect(g, x - 1, carY - 1, 12, 1, "#e0b23c");
  rect(g, x, carY, 10, 16, "#1a1a2a");
  rect(g, x + 1, carY + 1, 8, 14, "#8fd8f0");
  for (let yy = 1; yy < 15; yy++) for (let xx = 1; xx < 9; xx++) if ((xx + yy) % 4 === 0) px(g, x + xx, carY + yy, "#b8ecff");
  sprite(g, x + 2, carY + 5, PLAYER, {
    h: "#3a2414",
    s: "#f0c090",
    n: "#1f2a4a",
    w: "#ffffff",
    r: "#d03a3a",
    k: "#0b0a14",
  });
  rect(g, x + 7, carY + 12, 2, 3, "#6a3a1a"); // briefcase
  rect(g, x - 1, carY + 15, 12, 1, "#e0b23c");
  px(g, x + 9, carY + 2, moving ? (Math.floor(t * 8) % 2 ? "#5fff7a" : "#1a6a2a") : "#ffb030");
}

// Sky bridges from each floor's edge over to the mast.
export function drawBridge(g: G, cx: number, f: number, slabY: number) {
  const edge = cx + TOWER_W[zoneOf(f)] / 2;
  const x1 = cx + MAST_L;
  if (x1 - edge > 0) {
    rect(g, edge, slabY, x1 - edge, 1, "#2a2a3a");
    for (let xx = edge + 1; xx < x1; xx += 3) px(g, xx, slabY - 1, "#45455a");
  }
}

// ---------------- Street level ----------------
const CAR_COLORS = ["#f0c020", "#d03a3a", "#3a6ad0", "#e8e8e8", "#f0c020"];

export function drawStreet(g: G, cx: number, W: number, H: number, groundY: number, t: number) {
  if (groundY > H + 40 || groundY < -60) return;
  // dirt and rock below the street
  rect(g, 0, groundY + 7, W, H - groundY, "#4a3424");
  rect(g, 0, groundY + 52, W, H - groundY, "#3a281c");
  for (let k = 0; k < 90; k++) {
    const sx = Math.floor(hash(k, 1) * 700) - 350 + cx;
    const syy = groundY + 9 + Math.floor(hash(k, 2) * 80);
    if (sx >= 0 && sx < W && syy < H) rect(g, sx, syy, 2, 1, hash(k, 3) < 0.5 ? "#5a4434" : "#2e2016");
  }
  // sidewalk + road
  rect(g, 0, groundY - 1, W, 2, "#b8b8c0");
  rect(g, 0, groundY + 1, W, 6, "#3a3a44");
  for (let xx = ((cx % 12) + 12) % 12; xx < W; xx += 12) rect(g, xx, groundY + 4, 5, 1, "#e8d070");
  // traffic (behind the tower)
  for (let k = 0; k < 5; k++) {
    const dir = k % 2 ? 1 : -1;
    const span = 760;
    const pos = ((((hash(k, 11) * span + dir * t * (18 + k * 5)) % span) + span) % span) - span / 2;
    const x = Math.floor(cx + pos);
    if (x < -14 || x > W) continue;
    const c = CAR_COLORS[k];
    const y = groundY + (dir > 0 ? 0 : 2);
    rect(g, x, y - 3, 12, 3, c);
    rect(g, x + 3, y - 5, 6, 2, c);
    rect(g, x + (dir > 0 ? 7 : 4), y - 5, 2, 2, "#9fd8f0");
    rect(g, x + 1, y, 2, 1, "#111111");
    rect(g, x + 9, y, 2, 1, "#111111");
    if (c === "#f0c020") px(g, x + 5, y - 6, "#ffffff");
  }
  // street lamps
  for (let lx = -340; lx <= 340; lx += 44) {
    const x = cx + lx;
    if (x < -2 || x > W) continue;
    rect(g, x, groundY - 15, 1, 14, "#2a2a34");
    rect(g, x - 1, groundY - 16, 3, 1, "#2a2a34");
    px(g, x, groundY - 15, "#fff2a0");
  }
  // food cart by the front door
  const fx = cx - 64 - 24;
  if (fx > -24) {
    rect(g, fx + 9, groundY - 17, 1, 9, "#5a5a66");
    for (let k = 0; k < 16; k += 4) {
      rect(g, fx + 2 + k, groundY - 18, 2, 2, "#d03a3a");
      rect(g, fx + 4 + k, groundY - 18, 2, 2, "#f4f4f4");
    }
    rect(g, fx, groundY - 8, 20, 7, "#d8d8d8");
    text(g, "HALAL", fx + 1, groundY - 7, "#d03a3a");
    rect(g, fx + 2, groundY - 1, 2, 1, "#111111");
    rect(g, fx + 16, groundY - 1, 2, 1, "#111111");
    if (Math.floor(t * 3) % 3 === 0) px(g, fx + 6, groundY - 10 - (Math.floor(t * 6) % 3), "#e0e6f0");
  }
}

export const towerX = (cx: number, f: number) => cx - TOWER_W[zoneOf(f)] / 2;
export { textWidth };
