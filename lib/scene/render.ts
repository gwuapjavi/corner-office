// Draws one frame of the tower scene, back to front.

import { FH, floorBottomAlt, G, makeCanvas, TOP_FLOOR, TOWER_W, zoneOf, bayer } from "./core";
import { drawRoom } from "./rooms";
import { createSkyAssets, drawClouds, drawFlyers, drawSkyAndEarth, drawSkyline, drawSpace, Frame, SkyAssets } from "./sky";
import { drawBridge, drawCar, drawFacade, drawLedge, drawMast, drawSpire, drawStreet } from "./tower";

export type SceneAssets = SkyAssets & { scratch: HTMLCanvasElement };

export function createAssets(): SceneAssets {
  return { ...createSkyAssets(), scratch: makeCanvas(140, FH) };
}

export type SceneState = {
  W: number;
  H: number;
  cx: number; // tower center x
  focusY: number; // screen y where the camera's floor is centered
  camFloor: number; // where the camera is (float)
  t: number;
  officeFloor: number | null; // which floor is shown cut open
  reveal: number; // 0..1 dissolve-in of that office
  moving: boolean;
};

export function renderScene(g: G, s: SceneState, A: SceneAssets) {
  const { W, H, cx, focusY, t } = s;
  const camY = Math.round(floorBottomAlt(s.camFloor) + FH / 2);
  const f: Frame = { g, W, H, cx, focusY, camY, camF: s.camFloor, t, A };
  const sy = (alt: number) => Math.round(focusY - (alt - camY));

  drawSkyAndEarth(f);
  drawSpace(f);
  drawSkyline(f, true);
  drawClouds(f, false, 0, 0.8);
  drawFlyers(f);
  drawClouds(f, false, 0.8, 1);
  drawSkyline(f, false);
  drawStreet(g, cx, W, H, sy(0), t);

  // which floors are on screen
  const altLow = camY - (H - focusY);
  const altHigh = camY + focusY;
  const fLow = Math.max(0, Math.floor(altLow / FH));
  const fHigh = Math.min(TOP_FLOOR, Math.floor(altHigh / FH) + 1);

  // mast behind the bridges and car
  drawMast(g, cx, H, sy(TOP_FLOOR * FH + 10), sy(floorBottomAlt(0)), sy(0));

  for (let fl = fLow; fl <= fHigh; fl++) {
    const w = TOWER_W[zoneOf(fl)];
    const x = cx - w / 2;
    const yTop = sy(fl * FH);
    if (fl === s.officeFloor) {
      const edge = ["#6e3628", "#6a707c", "#22324d", "#5a7078", "#c8bfa8", "#3a2e1c", "#a07a1a"][zoneOf(fl)];
      rectFill(g, x, yTop, 1, FH - 2, fl === 0 ? "#5c5c66" : edge);
      rectFill(g, x + w - 1, yTop, 1, FH - 2, fl === 0 ? "#5c5c66" : edge);
      drawRoom(g, fl, x + 1, yTop, w - 2, FH - 2, t);
      rectFill(g, x, yTop + FH - 2, w, 2, "#1a1a22");
      if (s.reveal < 1) dissolveFacade(g, A, fl, x, yTop, w, t, s.reveal);
    } else {
      drawFacade(g, fl, x, yTop, w, t);
    }
    drawBridge(g, cx, fl, yTop + FH - 2);
  }
  for (let z = 1; z <= 6; z++) {
    const fb = z * 10;
    if (fb >= fLow && fb <= fHigh + 1) drawLedge(g, z, cx, sy(floorBottomAlt(fb)), t);
  }
  const roofY = sy(TOP_FLOOR * FH);
  if (roofY > -10 && roofY < H + 140) drawSpire(g, cx, roofY, t);

  // the elevator car rides with the camera
  const carY = sy(floorBottomAlt(s.camFloor) + 2) - 16;
  drawCar(g, cx, carY, s.moving, t);

  drawClouds(f, true, 1, 2);
}

function rectFill(g: G, x: number, y: number, w: number, h: number, c: string) {
  g.fillStyle = c;
  g.fillRect(Math.floor(x), Math.floor(y), w, h);
}

// Pixel-dissolve the facade away to reveal the office behind it.
function dissolveFacade(g: G, A: SceneAssets, fl: number, x: number, y: number, w: number, t: number, reveal: number) {
  const sc = A.scratch;
  const sg = sc.getContext("2d")!;
  sg.clearRect(0, 0, sc.width, sc.height);
  drawFacade(sg, fl, 0, 0, w, t);
  const lvl = reveal * 16;
  for (let by = 0; by < FH; by += 2)
    for (let bx = 0; bx < w; bx += 2) if (bayer(bx >> 1, by >> 1) < lvl) sg.clearRect(bx, by, 2, 2);
  g.drawImage(sc, 0, 0, w, FH, Math.floor(x), Math.floor(y), w, FH);
}
