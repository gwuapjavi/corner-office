// Daily Climb questions come from data/technicals.json, which is generated from
// the question bank sheet by scripts/import-questions.mjs. Don't edit the JSON
// by hand: change the sheet, export it to data/sheet/, and re-run the import
// (it also runs on every build). Aliases live in data/aliases.json.
//
// Answers not on the list get graded by AI, which can award up to VP.
// Only answers on the list can earn Corner Office.

import technicals from "@/data/technicals.json";

export type Depth = "mailroom" | "intern" | "analyst" | "vp" | "corner";
export type Status = "draft" | "needs-fix" | "checked";

type TechnicalRow = {
  id: string;
  prompt: string;
  topic: string;
  tiers: Record<"mailroom" | "intern" | "analyst" | "vp" | "cornerOffice", string[]>;
  aliases: Record<string, string[]>;
  status: string;
  notes?: string;
};

export type ClimbPrompt = {
  id: string;
  category: string;
  prompt: string;
  // Each entry is "Display name | alias | alias". The first name is what players see.
  answers: Record<Depth, string[]>;
  status: Status;
  notes?: string;
};

const TIER_KEY: Record<Depth, keyof TechnicalRow["tiers"]> = {
  mailroom: "mailroom",
  intern: "intern",
  analyst: "analyst",
  vp: "vp",
  corner: "cornerOffice",
};

function toPrompt(row: TechnicalRow): ClimbPrompt {
  const answers = {} as Record<Depth, string[]>;
  for (const depth of Object.keys(TIER_KEY) as Depth[]) {
    answers[depth] = (row.tiers[TIER_KEY[depth]] ?? []).map((a) => [a, ...(row.aliases[a] ?? [])].join(" | "));
  }
  return {
    id: row.id,
    category: row.topic,
    // The sheet ends prompts with a period; the game shows them without one.
    prompt: row.prompt.replace(/\.\s*$/, ""),
    answers,
    status: row.status as Status,
    notes: row.notes,
  };
}

export const CLIMB_PROMPTS: ClimbPrompt[] = (technicals as unknown as TechnicalRow[]).map(toPrompt);
