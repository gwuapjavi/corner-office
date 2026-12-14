"use client";

import { memo, useEffect, useRef } from "react";
import { createAssets, renderScene } from "@/lib/scene/render";

export type Insets = { top: number; right: number; bottom: number; left: number };

type Props = {
  floor: number; // the floor the camera should travel to
  mode?: "play" | "attract"; // attract = slow cinematic pan for the home page
  insets?: Insets; // screen space covered by UI, in CSS px; the tower centers in what's left
  onFloorChange?: (floor: number) => void; // fires as the elevator passes each floor
};

const NO_INSETS: Insets = { top: 0, right: 0, bottom: 0, left: 0 };
const MAX_SPEED = 14; // floors per second

function TowerScene({ floor, mode = "play", insets = NO_INSETS, onFloorChange }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Keep the latest props in refs so the animation loop never restarts.
  const live = useRef({ floor, mode, insets, onFloorChange });
  useEffect(() => {
    live.current = { floor, mode, insets, onFloorChange };
  });

  useEffect(() => {
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const g = canvas.getContext("2d")!;
    const assets = createAssets();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cam = { f: live.current.mode === "attract" ? 1 : 0, v: 0 };
    let office: number | null = null;
    let reveal = 1;
    let lastReported = -1;
    let raf = 0;
    let last = performance.now();
    const start = last;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = (now - start) / 1000;
      const { floor: target, mode: m, insets: ins } = live.current;

      // size: pick a whole-number pixel scale so the art stays crisp
      const cw = wrap.clientWidth;
      const ch = wrap.clientHeight;
      if (cw === 0 || ch === 0) {
        raf = requestAnimationFrame(frame);
        return;
      }
      const scale = Math.max(2, Math.min(6, Math.floor(cw / 190), Math.floor(ch / 200)));
      const W = Math.ceil(cw / scale);
      const H = Math.ceil(ch / scale);
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
        canvas.style.width = `${W * scale}px`;
        canvas.style.height = `${H * scale}px`;
        g.imageSmoothingEnabled = false;
      }

      // camera
      if (m === "attract") {
        cam.f = 1 + 43 * (0.5 - 0.5 * Math.cos((t * Math.PI * 2) / 48));
        cam.v = 1;
      } else if (reduceMotion) {
        cam.f = target;
        cam.v = 0;
      } else {
        const dx = target - cam.f;
        const desired = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, dx * 3.2));
        cam.v += (desired - cam.v) * Math.min(1, dt * 5);
        cam.f += cam.v * dt;
        if (Math.abs(dx) < 0.004 && Math.abs(cam.v) < 0.08) {
          cam.f = target;
          cam.v = 0;
        }
      }
      const moving = Math.abs(cam.v) > 0.05;

      // when the elevator stops, dissolve the facade to reveal the office
      if (m === "play" && !moving && Math.abs(target - cam.f) < 0.01) {
        if (office !== target) {
          office = target;
          reveal = reduceMotion ? 1 : 0;
        }
        reveal = Math.min(1, reveal + dt / 0.5);
      } else if (Math.abs(cam.v) > 0.6 || m === "attract") {
        office = null;
      }

      const rounded = Math.max(0, Math.round(cam.f));
      if (rounded !== lastReported) {
        lastReported = rounded;
        live.current.onFloorChange?.(rounded);
      }

      const focusX = Math.round((ins.left + (cw - ins.left - ins.right) / 2) / scale);
      const focusY = Math.round((ins.top + (ch - ins.top - ins.bottom) / 2) / scale);
      renderScene(
        g,
        { W, H, cx: focusX - 5, focusY, camFloor: cam.f, t, officeFloor: office, reveal, moving },
        assets,
      );
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div ref={wrapRef} className="absolute inset-0 overflow-hidden bg-[#07051a]" aria-hidden>
      <canvas ref={canvasRef} className="pixelated absolute left-0 top-0" />
    </div>
  );
}

export default memo(TowerScene);
