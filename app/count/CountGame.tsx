"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import NumberPad from "@/components/NumberPad";
import Results from "@/components/Results";
import { generateCountProblems, type CountProblem } from "@/lib/count/generate";
import { COUNT_TIME_LIMIT, countTier } from "@/lib/count/scoring";
import { getEasternDateKey } from "@/lib/date";
import { getTier, PROMPTS_PER_DAY, type TierId } from "@/lib/tiers";

type Phase = "loading" | "intro" | "playing" | "done";
type Feedback = { tier: TierId; answer: number };

const FEEDBACK_MS = 1200; // how long the "you got X" flash stays up
const MAX_DIGITS = 6;

// Today's result is saved in the browser so a refresh doesn't give a replay.
const storageKey = (dateKey: string) => `corner-office:count:${dateKey}`;

function loadSaved(dateKey: string): TierId[] | null {
  try {
    const raw = localStorage.getItem(storageKey(dateKey));
    return raw ? (JSON.parse(raw) as TierId[]) : null;
  } catch {
    return null;
  }
}

export default function CountGame() {
  const [dateKey, setDateKey] = useState("");
  const [problems, setProblems] = useState<CountProblem[]>([]);
  const [phase, setPhase] = useState<Phase>("loading");
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState("");
  const [results, setResults] = useState<TierId[]>([]);
  const [remaining, setRemaining] = useState(COUNT_TIME_LIMIT);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [shake, setShake] = useState(false);

  const startedAt = useRef(0); // when the current problem appeared
  const answered = useRef(false); // stops a problem from being scored twice

  // Work out today's date and problems once the page loads in the browser.
  useEffect(() => {
    const key = getEasternDateKey();
    const saved = loadSaved(key);
    /* eslint-disable react-hooks/set-state-in-effect -- reading the browser clock and storage has to happen after load */
    setDateKey(key);
    setProblems(generateCountProblems(key));
    if (saved) setResults(saved);
    setPhase(saved ? "done" : "intro");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const beginProblem = useCallback(() => {
    setInput("");
    setFeedback(null);
    setRemaining(COUNT_TIME_LIMIT);
    answered.current = false;
    startedAt.current = performance.now();
  }, []);

  const start = useCallback(() => {
    setResults([]);
    setIndex(0);
    setPhase("playing");
    beginProblem();
  }, [beginProblem]);

  const finishProblem = useCallback(
    (tier: TierId) => {
      if (answered.current) return;
      answered.current = true;
      setFeedback({ tier, answer: problems[index].answer });
      setResults((r) => [...r, tier]);
    },
    [problems, index],
  );

  // The countdown. Runs while a problem is on screen.
  useEffect(() => {
    if (phase !== "playing" || feedback) return;
    const id = setInterval(() => {
      const elapsed = (performance.now() - startedAt.current) / 1000;
      const left = Math.max(0, COUNT_TIME_LIMIT - elapsed);
      setRemaining(left);
      if (left <= 0) finishProblem("wrong");
    }, 50);
    return () => clearInterval(id);
  }, [phase, feedback, finishProblem]);

  // After the feedback flash, go to the next problem or the results.
  useEffect(() => {
    if (!feedback) return;
    const id = setTimeout(() => {
      if (index + 1 < PROMPTS_PER_DAY) {
        setIndex(index + 1);
        beginProblem();
      } else {
        setPhase("done");
      }
    }, FEEDBACK_MS);
    return () => clearTimeout(id);
  }, [feedback, index, beginProblem]);

  // Save the finished day.
  useEffect(() => {
    if (phase === "done" && results.length === PROMPTS_PER_DAY) {
      localStorage.setItem(storageKey(dateKey), JSON.stringify(results));
    }
  }, [phase, results, dateKey]);

  const submit = useCallback(() => {
    if (phase !== "playing" || feedback || input === "") return;
    if (Number(input) === problems[index].answer) {
      const seconds = (performance.now() - startedAt.current) / 1000;
      finishProblem(countTier(seconds));
    } else {
      // Wrong guess: clear it and let them keep trying until time runs out.
      setInput("");
      setShake(true);
      setTimeout(() => setShake(false), 350);
    }
  }, [phase, feedback, input, problems, index, finishProblem]);

  const addDigit = useCallback(
    (d: string) => {
      if (phase !== "playing" || feedback) return;
      setInput((cur) => (cur.length >= MAX_DIGITS ? cur : cur + d));
    },
    [phase, feedback],
  );

  const backspace = useCallback(() => setInput((cur) => cur.slice(0, -1)), []);

  // Let people use a real keyboard too.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (phase === "intro" && e.key === "Enter") return start();
      if (/^[0-9]$/.test(e.key)) addDigit(e.key);
      else if (e.key === "Backspace") backspace();
      else if (e.key === "Enter") submit();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, start, addDigit, backspace, submit]);

  if (phase === "loading") return null;

  if (phase === "intro") {
    return (
      <div className="flex max-w-sm flex-col items-center gap-6 text-center">
        <h1 className="text-4xl font-bold">Daily Count</h1>
        <p className="text-slate-300">
          {PROMPTS_PER_DAY} mental math problems. {COUNT_TIME_LIMIT} seconds each. The faster you
          answer, the higher you climb.
        </p>
        <p className="text-sm text-slate-400">
          Wrong guesses don&apos;t end the problem, they just cost you time.
        </p>
        <button
          type="button"
          onClick={start}
          className="w-full rounded-lg bg-amber-400 py-3 text-lg font-semibold text-slate-950 hover:bg-amber-300"
        >
          Start
        </button>
      </div>
    );
  }

  if (phase === "done") {
    return <Results modeName="Daily Count" dateKey={dateKey} tiers={results} />;
  }

  const problem = problems[index];
  const timePct = (remaining / COUNT_TIME_LIMIT) * 100;

  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-5">
      <div className="flex w-full justify-between text-sm text-slate-400">
        <span>
          {index + 1} / {PROMPTS_PER_DAY}
        </span>
        <span>{Math.ceil(remaining)}s</span>
      </div>

      {/* Timer bar */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full ${remaining <= 4 ? "bg-rose-500" : "bg-amber-400"}`}
          style={{ width: `${timePct}%` }}
        />
      </div>

      <div className="flex h-32 flex-col items-center justify-center text-center">
        <p className="text-sm uppercase tracking-widest text-slate-400">{problem.label}</p>
        <p className="text-4xl font-bold">{problem.prompt}</p>
        {problem.unit && <p className="text-sm text-slate-500">{problem.unit}</p>}
      </div>

      {feedback ? (
        <div className="flex h-16 flex-col items-center justify-center">
          <p
            className={`text-2xl font-bold ${feedback.tier === "wrong" ? "text-rose-400" : "text-amber-400"}`}
          >
            {feedback.tier === "wrong" ? "Time's up" : getTier(feedback.tier).name}
          </p>
          {feedback.tier === "wrong" && (
            <p className="text-sm text-slate-400">Answer: {feedback.answer}</p>
          )}
        </div>
      ) : (
        <div
          className={`flex h-16 w-full items-center justify-center rounded-lg border-2 text-3xl font-semibold ${
            shake ? "animate-shake border-rose-500" : "border-slate-700"
          }`}
        >
          {input || <span className="text-slate-600">?</span>}
        </div>
      )}

      <NumberPad
        onDigit={addDigit}
        onBackspace={backspace}
        onSubmit={submit}
        disabled={!!feedback}
      />
    </div>
  );
}
