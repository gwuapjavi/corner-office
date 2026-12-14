// Builds the 7 Daily Count problems from the date.
// Same date in = same problems out, so every player gets the same set.

export type CountProblem = {
  label: string; // small heading, e.g. "Percent"
  prompt: string; // what the player solves, e.g. "15% of 360"
  answer: number; // always a positive whole number
  unit?: string; // optional hint shown under the prompt
};

// Turns a string into a number (FNV-1a hash), used as the random seed.
function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Small seeded random number generator (mulberry32). Returns 0 to 1.
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateCountProblems(dateKey: string): CountProblem[] {
  const rand = mulberry32(hashString(`count:${dateKey}`));
  const int = (min: number, max: number) => min + Math.floor(rand() * (max - min + 1));
  const pick = <T,>(items: readonly T[]) => items[Math.floor(rand() * items.length)];

  // 1. Addition: two 2-digit numbers
  const a1 = int(21, 89);
  const b1 = int(21, 89);

  // 2. Subtraction: 3-digit minus 2-digit
  const a2 = int(120, 499);
  const b2 = int(21, 99);

  // 3. Multiplication: 2-digit times 1-digit
  const a3 = int(12, 49);
  const b3 = int(3, 9);

  // 4. Percent of a number. Base is a multiple of 20 and every percent is a
  //    multiple of 5, so the answer always comes out whole.
  const pct4 = pick([10, 15, 20, 25, 30, 40, 60, 75] as const);
  const base4 = 20 * int(3, 30);

  // 5. Division that comes out even
  const d5 = int(3, 9);
  const q5 = int(14, 99);

  // 6. Growth: grow a number by a percent (same whole-number trick as #4)
  const pct6 = pick([5, 10, 15, 20, 25, 30, 40, 50] as const);
  const base6 = 20 * int(3, 25);

  // 7. Enterprise value: EBITDA times a multiple
  const ebitda7 = 5 * int(3, 19);
  const mult7 = int(6, 14);

  return [
    { label: "Add", prompt: `${a1} + ${b1}`, answer: a1 + b1 },
    { label: "Subtract", prompt: `${a2} − ${b2}`, answer: a2 - b2 },
    { label: "Multiply", prompt: `${a3} × ${b3}`, answer: a3 * b3 },
    { label: "Percent", prompt: `${pct4}% of ${base4}`, answer: (pct4 * base4) / 100 },
    { label: "Divide", prompt: `${d5 * q5} ÷ ${d5}`, answer: q5 },
    { label: "Growth", prompt: `${base6} grown ${pct6}%`, answer: (base6 * (100 + pct6)) / 100 },
    {
      label: "Enterprise value",
      prompt: `$${ebitda7}M EBITDA at ${mult7}x`,
      answer: ebitda7 * mult7,
      unit: "in $M",
    },
  ];
}
