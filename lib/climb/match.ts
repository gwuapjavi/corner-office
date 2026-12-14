// Checks a typed answer against a question's accepted list.
// Forgiving about capitals, punctuation, "&" vs "and", plurals and small typos.

import type { ClimbPrompt, Depth } from "./bank";

export const DEPTHS: Depth[] = ["mailroom", "intern", "analyst", "vp", "corner"];

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9%+ ]+/g, " ")
    .split(/\s+/)
    .filter((w) => w && w !== "a" && w !== "an" && w !== "the")
    .map((w) => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w))
    .join(" ");
}

function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

// How many typos we forgive depends on how long the word is.
const typoAllowance = (len: number) => (len >= 10 ? 2 : len >= 5 ? 1 : 0);

export type ListedAnswer = { depth: Depth; display: string; aliases: string[] };

export function listedAnswers(p: ClimbPrompt): ListedAnswer[] {
  return DEPTHS.flatMap((depth) =>
    p.answers[depth].map((entry) => {
      const names = entry.split("|").map((n) => n.trim()).filter(Boolean);
      return { depth, display: names[0], aliases: names.map(normalize) };
    }),
  );
}

// Returns the matching listed answer, or null if it's not on the list.
export function matchAnswer(p: ClimbPrompt, typed: string): ListedAnswer | null {
  const n = normalize(typed);
  if (!n) return null;
  const all = listedAnswers(p);
  // exact matches first (so a typo can't steal a better exact match).
  // Spaces are ignored here, so "10k" matches "10-K" and "pacman" matches "Pac-Man".
  const squash = (s: string) => s.replace(/ /g, "");
  const exact = all.find((a) => a.aliases.includes(n)) ?? all.find((a) => a.aliases.some((al) => squash(al) === squash(n)));
  if (exact) return exact;
  const allow = typoAllowance(n.length);
  if (allow === 0) return null;
  let best: ListedAnswer | null = null;
  let bestDist = allow + 1;
  for (const a of all)
    for (const alias of a.aliases) {
      if (alias.length < 5) continue; // never fuzzy-match short acronyms
      const d = editDistance(n, alias, allow);
      if (d < bestDist) {
        best = a;
        bestDist = d;
      }
    }
  return best;
}
