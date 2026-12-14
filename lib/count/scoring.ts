import type { TierId } from "@/lib/tiers";

export const COUNT_TIME_LIMIT = 15; // seconds per problem

// How fast you need to be for each tier (seconds to get the right answer).
// Tweak these numbers to make the game easier or harder.
const SPEED_TIERS: { maxSeconds: number; tier: TierId }[] = [
  { maxSeconds: 3, tier: "corner" },
  { maxSeconds: 5, tier: "vp" },
  { maxSeconds: 8, tier: "analyst" },
  { maxSeconds: 11, tier: "intern" },
  { maxSeconds: COUNT_TIME_LIMIT, tier: "mailroom" },
];

// seconds = how long it took to get it right, or null if they never did.
export function countTier(seconds: number | null): TierId {
  if (seconds === null) return "wrong";
  return SPEED_TIERS.find((s) => seconds <= s.maxSeconds)?.tier ?? "wrong";
}
