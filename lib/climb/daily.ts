// Picks today's 7 Daily Climb questions. Same date = same questions for everyone.
// Only questions marked "checked" in the sheet are in the rotation. Until there
// are at least 7 checked ones, drafts fill in so the game never breaks
// (needs-fix questions are never used).
// The pool is shuffled once (with a fixed seed), then each day takes the next 7.
// It only repeats after it runs through the whole pool, so add questions to go longer.

import { CLIMB_PROMPTS, type ClimbPrompt } from "./bank";

const LAUNCH = Date.UTC(2027, 0, 11);
const PER_DAY = 7;

function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CHECKED = CLIMB_PROMPTS.filter((p) => p.status === "checked");
const POOL = CHECKED.length >= PER_DAY ? CHECKED : CLIMB_PROMPTS.filter((p) => p.status !== "needs-fix");

const SHUFFLED: ClimbPrompt[] = (() => {
  const list = [...POOL];
  const rand = seeded(7011);
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
})();

export function dayNumber(dateKey: string): number {
  const [y, m, d] = dateKey.split("-").map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - LAUNCH) / 86400000);
}

export function getClimbPrompts(dateKey: string): ClimbPrompt[] {
  const n = SHUFFLED.length;
  const start = (((dayNumber(dateKey) * PER_DAY) % n) + n) % n;
  return Array.from({ length: PER_DAY }, (_, i) => SHUFFLED[(start + i) % n]);
}

export function findPrompt(id: string): ClimbPrompt | undefined {
  return CLIMB_PROMPTS.find((p) => p.id === id);
}
