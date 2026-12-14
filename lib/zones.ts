// The 7 zones of the tower. Each zone is 10 floors (the top one gets floor 70 too).
// These are just for the look and the labels. Scoring still uses the tiers in tiers.ts.
export const ZONES = [
  { title: "Intern", short: "Intern", place: "Intern Bullpen", from: 0 },
  { title: "Analyst", short: "Analyst", place: "Cubicle Farm", from: 10 },
  { title: "Associate", short: "Associate", place: "Associate Row", from: 20 },
  { title: "Vice President", short: "VP", place: "VP Suites", from: 30 },
  { title: "Director", short: "Director", place: "Cloud Lounge", from: 40 },
  { title: "Managing Director", short: "MD", place: "Low Earth Orbit", from: 50 },
  { title: "Top Floor Boss", short: "Top Boss", place: "The Penthouse", from: 60 },
] as const;

export type Zone = (typeof ZONES)[number];

export function zoneForFloor(floor: number): Zone {
  return ZONES[Math.min(6, Math.max(0, Math.floor(floor / 10)))];
}

export function placeForFloor(floor: number): string {
  if (floor <= 0) return "B1 · Mailroom";
  if (floor >= 70) return "The Corner Office";
  return zoneForFloor(floor).place;
}

// The next goal above this floor, or null once you're at the very top (floor 70).
export function nextZone(floor: number): { title: string; from: number } | null {
  if (floor >= 70) return null;
  return ZONES.find((z) => z.from > floor) ?? { title: "The Corner Office", from: 70 };
}
