// Grades an answer in the browser: instant if it's on the list,
// otherwise asks the server's AI grader.

import type { TierId } from "@/lib/tiers";
import type { ClimbPrompt } from "./bank";
import { matchAnswer } from "./match";

export type ClimbPick = {
  answer: string; // what the player typed
  tier: TierId;
  name: string; // clean name of the answer they gave
  note: string; // short explanation (AI-graded answers)
  source: "list" | "ai" | "none";
  tries?: string[]; // wrong guesses before the final result
  offline?: boolean; // true if the AI grader couldn't be reached for this guess
  why?: string; // why it was offline (shown only while test tools are on)
};

export async function gradeAnswer(prompt: ClimbPrompt, answer: string): Promise<ClimbPick> {
  const typed = answer.trim();
  if (!typed) return { answer: "", tier: "wrong", name: "", note: "No answer", source: "none" };

  const listed = matchAnswer(prompt, typed);
  if (listed) return { answer: typed, tier: listed.depth, name: listed.display, note: "", source: "list" };

  try {
    const res = await fetch("/api/grade", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ promptId: prompt.id, answer: typed }),
      // The server gives up on the AI after ~4.5s; this is a safety net on top.
      signal: AbortSignal.timeout(6_000),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { why?: string };
      throw new Error(err.why ?? `server error ${res.status}`);
    }
    const g = (await res.json()) as { correct: boolean; tier: TierId; answer_name: string; reason: string };
    return {
      answer: typed,
      tier: g.correct ? g.tier : "wrong",
      name: g.answer_name || typed,
      note: g.reason,
      source: "ai",
    };
  } catch (e) {
    const why = e instanceof Error && e.name === "TimeoutError" ? "took over 6s" : e instanceof Error ? e.message : "";
    return { answer: typed, tier: "wrong", name: typed, note: "", source: "none", offline: true, why };
  }
}
