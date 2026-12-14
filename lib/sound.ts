// 8-bit sound effects, synthesized in the browser (no audio files), like the pixel art.
// Browsers only allow sound after the player taps something, so the first sound
// should come from a click (the START button does this).

import type { TierId } from "./tiers";

const MUTE_KEY = "corner-office:sound";
const MASTER = 0.22;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
const listeners = new Set<() => void>();

export function isMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "off";
  } catch {
    return false;
  }
}

export function setMuted(muted: boolean) {
  try {
    localStorage.setItem(MUTE_KEY, muted ? "off" : "on");
  } catch {}
  listeners.forEach((l) => l());
}

export function onMuteChange(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function audio(): AudioContext | null {
  if (typeof window === "undefined" || isMuted()) return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = MASTER;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

type Wave = OscillatorType;

// One note: a wave at `freq` starting `at` seconds from now, with a quick fade so it doesn't click.
function tone(freq: number, at: number, dur: number, type: Wave = "square", vol = 0.5, slideTo?: number) {
  const c = audio();
  if (!c || !master) return;
  const t = c.currentTime + at;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.005);
  g.gain.setValueAtTime(vol, t + Math.max(0.005, dur - 0.03));
  g.gain.linearRampToValueAtTime(0, t + dur);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

// Note name -> frequency, e.g. "C5", "G#4".
function hz(note: string): number {
  const m = /^([A-G])(#?)(\d)$/.exec(note);
  if (!m) return 440;
  const semis = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1] as "C"] + (m[2] ? 1 : 0) + (Number(m[3]) - 4) * 12;
  return 440 * 2 ** (semis / 12);
}

function melody(notes: string[], step: number, type: Wave = "square", vol = 0.4, lastHold = 1) {
  notes.forEach((n, i) => {
    const last = i === notes.length - 1;
    tone(hz(n), i * step, last ? step * lastHold : step * 0.9, type, vol);
  });
}

// Deeper answers get longer, higher fanfares.
const TIER_TUNES: Record<Exclude<TierId, "wrong">, string[]> = {
  mailroom: ["C5", "E5"],
  intern: ["C5", "E5", "G5"],
  analyst: ["C5", "E5", "G5", "C6"],
  vp: ["C5", "E5", "G5", "C6", "E6"],
  corner: ["C5", "E5", "G5", "C6", "E6", "G6", "C7"],
};

export const sfx = {
  click() {
    tone(880, 0, 0.03, "square", 0.18);
  },
  start() {
    tone(hz("B5"), 0, 0.07, "square", 0.35);
    tone(hz("E6"), 0.07, 0.3, "square", 0.35);
  },
  // A guess that wasn't right. You can keep trying.
  wrong() {
    tone(180, 0, 0.16, "sawtooth", 0.3, 110);
  },
  // Result of a question.
  tier(tier: TierId) {
    if (tier === "wrong") {
      melody(["G4", "E4", "C4"], 0.1, "triangle", 0.5);
      tone(98, 0.3, 0.35, "sawtooth", 0.2, 70);
      return;
    }
    const notes = TIER_TUNES[tier];
    melody(notes, tier === "corner" ? 0.07 : 0.08, "square", 0.32, tier === "corner" ? 5 : 2);
    if (tier === "corner") melody(notes.map((n) => n.replace(/\d/, (d) => String(Number(d) - 1))), 0.07, "triangle", 0.3, 5);
  },
  // Clock tick for the last few seconds.
  tick(secondsLeft: number) {
    tone(secondsLeft <= 3 ? 1500 : 1150, 0, 0.03, "triangle", 0.35);
  },
  // Tiny blip for each floor the elevator passes.
  floor(n: number) {
    tone(220 + Math.min(n, 70) * 9, 0, 0.025, "square", 0.06);
  },
  // Elevator arrives.
  ding() {
    tone(hz("E6"), 0, 0.9, "sine", 0.4);
    tone(hz("E7"), 0, 0.25, "sine", 0.08);
  },
  // End of the day: a little tune that's bigger the higher you got.
  finish(floor: number) {
    if (floor >= 60) melody(["C5", "G4", "C5", "E5", "G5", "E5", "G5", "C6"], 0.11, "square", 0.3, 4);
    else if (floor >= 30) melody(["C5", "E5", "G5", "E5", "C6"], 0.12, "square", 0.3, 3);
    else melody(["C5", "D5", "E5", "C5"], 0.13, "triangle", 0.4, 2);
  },
};
