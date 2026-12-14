// Server-only protections for the AI grader: rate limits, a spending backstop,
// a circuit breaker for when Anthropic is down, an injection filter, and logging.
//
// Storage: if an Upstash Redis database is connected in Vercel (it adds the
// KV_REST_API_URL / KV_REST_API_TOKEN env vars), limits are shared across every
// server copy and AI grades are saved for 60 days. Without it, everything still
// works but limits are per server copy and grades only go to Vercel's logs.

import { createHash } from "node:crypto";
import { Redis } from "@upstash/redis";
import { getEasternDateKey } from "@/lib/date";
import { getClimbPrompts } from "./daily";
import { shiftDay, testToolsOn } from "@/lib/testMode";

// ---------- limits (tune here) ----------
export const LIMITS = {
  perIpPerMinute: 20, // AI grades one person can trigger per minute
  perIpPerDay: 150, // ...and per day (7 questions, lots of guesses, still plenty)
  globalPerDay: 20_000, // backstop for the whole site per day (~$1-2 of Haiku)
};

// ---------- storage ----------
const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;
export const storageMode = redis ? "redis" : "memory";

const memory = new Map<string, { count: number; expiresAt: number }>();

// Adds 1 to a counter that resets after `seconds`, returns the new count.
async function bump(key: string, seconds: number): Promise<number> {
  if (redis) {
    try {
      const n = await redis.incr(key);
      if (n === 1) await redis.expire(key, seconds);
      return n;
    } catch (e) {
      console.error("Redis unavailable, using memory limits", e);
    }
  }
  const now = Date.now();
  const entry = memory.get(key);
  if (!entry || entry.expiresAt < now) {
    if (memory.size > 50_000) memory.clear();
    memory.set(key, { count: 1, expiresAt: now + seconds * 1000 });
    return 1;
  }
  entry.count += 1;
  return entry.count;
}

// We never store raw IP addresses, only a short one-way hash.
const hashIp = (ip: string) => createHash("sha256").update(`corner-office:${ip}`).digest("hex").slice(0, 16);

export function clientIp(request: Request): string {
  // Vercel sets these headers itself, so players can't fake them.
  return request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

// Returns a reason if this request should NOT get an AI grade.
export async function overLimit(ip: string): Promise<string | null> {
  const day = getEasternDateKey();
  const who = hashIp(ip);
  const minute = Math.floor(Date.now() / 60_000);
  const [m, d, g] = await Promise.all([
    bump(`rl:m:${who}:${minute}`, 70),
    bump(`rl:d:${who}:${day}`, 26 * 3600),
    bump(`rl:g:${day}`, 26 * 3600),
  ]);
  if (m > LIMITS.perIpPerMinute) return "too many guesses this minute";
  if (d > LIMITS.perIpPerDay) return "daily AI grading limit reached";
  if (g > LIMITS.globalPerDay) {
    if (g === LIMITS.globalPerDay + 1) console.error(`Global AI grading cap hit for ${day}`);
    return "AI grading is busy today";
  }
  return null;
}

// ---------- only today's puzzle ----------
// Today's 7 prompts, plus yesterday's for anyone who started just before midnight.
// Before launch (test tools on) any question can be graded so the TEST bar works.
export function promptAllowedToday(promptId: string): boolean {
  if (testToolsOn()) return true;
  const today = getEasternDateKey();
  return [today, shiftDay(today, -1)].some((day) => getClimbPrompts(day).some((p) => p.id === promptId));
}

// ---------- circuit breaker ----------
// If Anthropic fails a few times in a row, stop calling it for a minute, so
// players get an instant "offline" instead of waiting on every guess.
let failures = 0;
let openUntil = 0;
export const breaker = {
  isOpen: () => Date.now() < openUntil,
  success() {
    failures = 0;
  },
  failure() {
    failures += 1;
    if (failures >= 3) {
      openUntil = Date.now() + 60_000;
      failures = 0;
      console.error("AI grader failing repeatedly, pausing AI grading for 60s");
    }
  },
};

// ---------- prompt injection ----------
// Answers that try to talk to the grader never reach it. Real finance answers
// don't contain these phrases. (Listed answers are matched before this runs,
// so e.g. "Ignores capex" still works.)
const INJECTION =
  /\b(ignore|disregard|override|instructions?|system|prompt|grader|grading|grade (this|it|me)|mark (this|it|me|as)|you are|you're an?|as an ai|pretend|roleplay|jailbreak|respond with|output|return (true|correct)|correct[:=]|true[:=]|json|tier\s*[:=])\b/i;

export function looksLikeInjection(answer: string): boolean {
  return INJECTION.test(answer) || /[{}<>`]|https?:/.test(answer);
}

// ---------- logging ----------
export type GradeLog = {
  at: string;
  day: string;
  promptId: string;
  prompt: string;
  answer: string;
  correct: boolean;
  tier: string;
  answer_name: string;
  reason: string;
  ms: number;
};

// Every AI grade goes to Vercel's logs (search "ai-grade") and, if Redis is
// connected, to a list per day ("ai-grades:2027-01-11") kept for 60 days.
export async function logGrade(entry: GradeLog) {
  console.log(JSON.stringify({ event: "ai-grade", ...entry }));
  if (!redis) return;
  try {
    const key = `ai-grades:${entry.day}`;
    await redis.lpush(key, JSON.stringify(entry));
    await redis.ltrim(key, 0, 9_999);
    await redis.expire(key, 60 * 86400);
  } catch (e) {
    console.error("Couldn't save AI grade to Redis", e);
  }
}
