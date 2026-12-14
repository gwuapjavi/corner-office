// The six tiers a prompt can land on. Shared by both game modes.
export const TIERS = [
  { id: "wrong", name: "Wrong", points: 0, emoji: "⬛", color: "bg-slate-700" },
  { id: "mailroom", name: "Mailroom", points: 10, emoji: "🟫", color: "bg-amber-800" },
  { id: "intern", name: "Intern", points: 30, emoji: "🟨", color: "bg-yellow-400" },
  { id: "analyst", name: "Analyst", points: 60, emoji: "🟩", color: "bg-emerald-500" },
  { id: "vp", name: "VP", points: 85, emoji: "🟦", color: "bg-sky-500" },
  { id: "corner", name: "Corner Office", points: 100, emoji: "🟪", color: "bg-violet-500" },
] as const;

export type TierId = (typeof TIERS)[number]["id"];
export type Tier = (typeof TIERS)[number];

export const PROMPTS_PER_DAY = 7;
export const POINTS_PER_FLOOR = 10;
export const MAX_FLOOR = (PROMPTS_PER_DAY * 100) / POINTS_PER_FLOOR; // 70

export function getTier(id: TierId): Tier {
  return TIERS.find((t) => t.id === id)!;
}

export function totalPoints(tiers: TierId[]): number {
  return tiers.reduce((sum, id) => sum + getTier(id).points, 0);
}

// 10 points = 1 floor. Partial floors round down.
export function floorReached(tiers: TierId[]): number {
  return Math.floor(totalPoints(tiers) / POINTS_PER_FLOOR);
}
