"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Hud from "@/components/Hud";
import NumberPad from "@/components/NumberPad";
import ResultsPanel from "@/components/ResultsPanel";
import TierStamp from "@/components/TierStamp";
import TowerScene from "@/components/TowerScene";
import { useInsets } from "@/components/useInsets";
import { generateCountProblems, type CountProblem } from "@/lib/count/generate";
import { COUNT_TIME_LIMIT, countTier } from "@/lib/count/scoring";
import { playDateKey } from "@/lib/testMode";
import TestBar from "@/components/TestBar";
import { sfx } from "@/lib/sound";
import { floorReached, PROMPTS_PER_DAY, type TierId } from "@/lib/tiers";

type Phase = "loading" | "intro" | "playing" | "done";
type Feedback = { tier: TierId; answer: number };

const FEEDBACK_MS = 1200; // how long the "you got X" flash stays up
const MAX_DIGITS = 6;
const HUD_HEIGHT = 64;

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
  const [shownFloor, setShownFloor] = useState(0); // what the elevator display reads

  const startedAt = useRef(0); // when the current problem appeared
  const answered = useRef(false); // stops a problem from being scored twice
  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const insets = useInsets(containerRef, panelRef, HUD_HEIGHT);

  const towerFloor = floorReached(results);

  // Work out today's date and problems once the page loads in the browser.
  useEffect(() => {
    const key = playDateKey();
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
    sfx.start();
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
      sfx.wrong();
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

  const problem = problems[index];
  const secondsLeft = Math.ceil(remaining);

  // Sounds: tick in the last 5 seconds, a tune when the day is done.
  const lastTick = useRef(0);
  useEffect(() => {
    if (phase !== "playing" || feedback || secondsLeft > 5 || secondsLeft < 1 || lastTick.current === secondsLeft) return;
    lastTick.current = secondsLeft;
    sfx.tick(secondsLeft);
  }, [phase, feedback, secondsLeft]);
  const prevPhase = useRef(phase);
  useEffect(() => {
    if (prevPhase.current === "playing" && phase === "done") setTimeout(() => sfx.finish(towerFloor), 600);
    prevPhase.current = phase;
  }, [phase, towerFloor]);

  return (
    <div ref={containerRef} className="fixed inset-0 overflow-hidden">
      <TowerScene floor={towerFloor} insets={insets} onFloorChange={setShownFloor} />

      <Hud
        floor={shownFloor}
        climbing={shownFloor < towerFloor}
        right={
          phase === "playing" ? (
            <div className="px-led flex h-11 shrink-0 items-center px-2 font-pixel text-[12px] text-[#e8e4ff]">
              {index + 1}/{PROMPTS_PER_DAY}
            </div>
          ) : null
        }
      />

      <TestBar dateKey={dateKey} storageKey={storageKey(dateKey)} />

      {/* Big tier stamp over the tower after each answer */}
      {feedback && phase === "playing" && (
        <TierStamp key={index} tier={feedback.tier} top={HUD_HEIGHT + 12} left={insets.left} right={insets.right} />
      )}

      {/* The control panel: bottom on phones, right side on big screens */}
      <div
        ref={panelRef}
        className="absolute inset-x-0 bottom-0 z-20 flex justify-center p-2 lg:inset-x-auto lg:bottom-auto lg:right-10 lg:top-1/2 lg:w-[440px] lg:-translate-y-1/2 lg:p-0"
      >
        {phase !== "loading" && (
          <div className="px-panel w-full max-w-md p-3 sm:p-4">
            {phase === "intro" && (
              <div className="flex flex-col items-center gap-3 text-center">
                <h1 className="font-pixel text-[18px] text-gold">DAILY COUNT</h1>
                <p className="text-[22px] leading-tight text-[#e8e4ff]">
                  {PROMPTS_PER_DAY} mental math problems. {COUNT_TIME_LIMIT} seconds each.
                  <br />
                  Answer fast, ride the elevator up.
                </p>
                <p className="text-[18px] leading-tight text-[#8a84b8]">
                  Everyone starts in the mailroom. Wrong guesses just cost you time.
                </p>
                <button type="button" onClick={start} className="px-btn w-full bg-gold py-3 text-[14px] text-ink">
                  START
                </button>
              </div>
            )}

            {phase === "playing" && problem && (
              <div className="flex flex-col gap-2 sm:gap-3">
                {/* timer: one block per second */}
                <div className="flex gap-[3px]" aria-label={`${secondsLeft} seconds left`}>
                  {Array.from({ length: COUNT_TIME_LIMIT }, (_, i) => (
                    <div
                      key={i}
                      className={`h-3 flex-1 border-2 border-ink ${secondsLeft <= 4 && i < secondsLeft ? "animate-blink" : ""}`}
                      style={{
                        background:
                          i >= secondsLeft ? "#14112a" : secondsLeft <= 4 ? "#ff5a6a" : secondsLeft <= 8 ? "#ffd23f" : "#3fbf6a",
                      }}
                    />
                  ))}
                </div>

                <div className="text-center">
                  <p className="font-pixel text-[9px] uppercase text-gold">{problem.label}</p>
                  <p data-prompt className="text-[40px] leading-none text-white sm:text-[44px]">{problem.prompt}</p>
                  {problem.unit && <p className="text-[18px] leading-none text-[#8a84b8]">{problem.unit}</p>}
                </div>

                <div
                  className={`px-lcd flex h-12 items-center sm:h-14 justify-center text-[40px] ${shake ? "animate-shake" : ""}`}
                  style={shake ? { color: "#ff5a6a" } : undefined}
                >
                  {feedback ? (
                    feedback.tier === "wrong" ? (
                      <span className="text-[#ff8a96]">ANSWER: {feedback.answer}</span>
                    ) : (
                      <span>{problem.answer} ✓</span>
                    )
                  ) : (
                    input || <span className="animate-blink text-[#2f6a44]">_</span>
                  )}
                </div>

                <NumberPad onDigit={addDigit} onBackspace={backspace} onSubmit={submit} disabled={!!feedback} />
              </div>
            )}

            {phase === "done" && <ResultsPanel modeName="Daily Count" dateKey={dateKey} tiers={results} />}
          </div>
        )}
      </div>
    </div>
  );
}
