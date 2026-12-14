"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Hud from "@/components/Hud";
import ResultsPanel from "@/components/ResultsPanel";
import TierStamp from "@/components/TierStamp";
import TowerScene from "@/components/TowerScene";
import { useInsets } from "@/components/useInsets";
import type { ClimbPrompt } from "@/lib/climb/bank";
import { getClimbPrompts } from "@/lib/climb/daily";
import { gradeAnswer, type ClimbPick } from "@/lib/climb/grade";
import { listedAnswers } from "@/lib/climb/match";
import { getEasternDateKey } from "@/lib/date";
import { floorReached, getTier, PROMPTS_PER_DAY } from "@/lib/tiers";

type Phase = "loading" | "intro" | "playing" | "done";

export const CLIMB_TIME_LIMIT = 30; // seconds per question
const FEEDBACK_MS = 2200; // a bit longer than Count, so there's time to read the answer
const HUD_HEIGHT = 64;
const MAX_LENGTH = 60;

const storageKey = (dateKey: string) => `corner-office:climb:${dateKey}`;

function loadSaved(dateKey: string): ClimbPick[] | null {
  try {
    const raw = localStorage.getItem(storageKey(dateKey));
    return raw ? (JSON.parse(raw) as ClimbPick[]) : null;
  } catch {
    return null;
  }
}

// The deepest answer on the list, to show what you could have said.
const deepCut = (p: ClimbPrompt) => listedAnswers(p).filter((a) => a.depth === "corner")[0]?.display ?? "";

export default function ClimbGame() {
  const [dateKey, setDateKey] = useState("");
  const [prompts, setPrompts] = useState<ClimbPrompt[]>([]);
  const [phase, setPhase] = useState<Phase>("loading");
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState("");
  const [picks, setPicks] = useState<ClimbPick[]>([]);
  const [remaining, setRemaining] = useState(CLIMB_TIME_LIMIT);
  const [grading, setGrading] = useState(false);
  const [feedback, setFeedback] = useState<ClimbPick | null>(null);
  const [shownFloor, setShownFloor] = useState(0);

  const startedAt = useRef(0);
  const answered = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const insets = useInsets(containerRef, panelRef, HUD_HEIGHT);

  const tiers = picks.map((p) => p.tier);
  const towerFloor = floorReached(tiers);

  useEffect(() => {
    const key = getEasternDateKey();
    const saved = loadSaved(key);
    /* eslint-disable react-hooks/set-state-in-effect -- reading the browser clock and storage has to happen after load */
    setDateKey(key);
    setPrompts(getClimbPrompts(key));
    if (saved) setPicks(saved);
    setPhase(saved ? "done" : "intro");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const beginQuestion = useCallback(() => {
    setInput("");
    setFeedback(null);
    setGrading(false);
    setRemaining(CLIMB_TIME_LIMIT);
    answered.current = false;
    startedAt.current = performance.now();
    setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  const start = useCallback(() => {
    setPicks([]);
    setIndex(0);
    setPhase("playing");
    beginQuestion();
  }, [beginQuestion]);

  // One answer per question. The clock stops while it's being graded.
  const submit = useCallback(
    async (text: string) => {
      if (answered.current || !prompts[index]) return;
      answered.current = true;
      setGrading(true);
      const pick = await gradeAnswer(prompts[index], text);
      setGrading(false);
      setFeedback(pick);
      setPicks((p) => [...p, pick]);
    },
    [prompts, index],
  );

  // Countdown. When time runs out, whatever is typed gets submitted.
  const inputLive = useRef(input);
  useEffect(() => {
    inputLive.current = input;
  }, [input]);
  useEffect(() => {
    if (phase !== "playing" || feedback || grading) return;
    const id = setInterval(() => {
      const left = Math.max(0, CLIMB_TIME_LIMIT - (performance.now() - startedAt.current) / 1000);
      setRemaining(left);
      if (left <= 0) submit(inputLive.current);
    }, 100);
    return () => clearInterval(id);
  }, [phase, feedback, grading, submit]);

  // After the feedback, move on.
  useEffect(() => {
    if (!feedback) return;
    const id = setTimeout(() => {
      if (index + 1 < PROMPTS_PER_DAY) {
        setIndex(index + 1);
        beginQuestion();
      } else {
        setPhase("done");
      }
    }, FEEDBACK_MS);
    return () => clearTimeout(id);
  }, [feedback, index, beginQuestion]);

  useEffect(() => {
    if (phase === "done" && picks.length === PROMPTS_PER_DAY) {
      localStorage.setItem(storageKey(dateKey), JSON.stringify(picks));
    }
  }, [phase, picks, dateKey]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (phase === "intro" && e.key === "Enter") start();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, start]);

  const prompt = prompts[index];
  // Show the clock in 2-second blocks so the bar has 15 segments like Daily Count.
  const blocksLeft = Math.ceil(remaining / 2);
  const secondsLeft = Math.ceil(remaining);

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

      {feedback && phase === "playing" && (
        <TierStamp
          key={index}
          tier={feedback.tier}
          top={HUD_HEIGHT + 12}
          left={insets.left}
          right={insets.right}
          wrongLabel={feedback.answer ? "NOPE!" : "TIME!"}
        />
      )}

      <div
        ref={panelRef}
        className="absolute inset-x-0 bottom-0 z-20 flex justify-center p-2 lg:inset-x-auto lg:bottom-auto lg:right-10 lg:top-1/2 lg:w-[440px] lg:-translate-y-1/2 lg:p-0"
      >
        {phase !== "loading" && (
          <div className="px-panel max-h-[70dvh] w-full max-w-md overflow-y-auto p-3 sm:p-4 lg:max-h-[85dvh]">
            {phase === "intro" && (
              <div className="flex flex-col items-center gap-3 text-center">
                <h1 className="font-pixel text-[18px] text-gold">DAILY CLIMB</h1>
                <p className="text-[22px] leading-tight text-[#e8e4ff]">
                  {PROMPTS_PER_DAY} IB technicals. {CLIMB_TIME_LIMIT} seconds each. One answer per question.
                </p>
                <p className="text-[18px] leading-tight text-[#8a84b8]">
                  Every right answer climbs. The deeper the cut, the higher you go. The answer everyone says gets you
                  the mailroom.
                </p>
                <button type="button" onClick={start} className="px-btn w-full bg-gold py-3 text-[14px] text-ink">
                  START
                </button>
              </div>
            )}

            {phase === "playing" && prompt && (
              <form
                className="flex flex-col gap-2 sm:gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (input.trim()) submit(input);
                }}
              >
                <div className="flex gap-[3px]" aria-label={`${secondsLeft} seconds left`}>
                  {Array.from({ length: CLIMB_TIME_LIMIT / 2 }, (_, i) => (
                    <div
                      key={i}
                      className={`h-3 flex-1 border-2 border-ink ${secondsLeft <= 6 && i < blocksLeft && !grading && !feedback ? "animate-blink" : ""}`}
                      style={{
                        background:
                          i >= blocksLeft ? "#14112a" : secondsLeft <= 6 ? "#ff5a6a" : secondsLeft <= 15 ? "#ffd23f" : "#3fbf6a",
                      }}
                    />
                  ))}
                </div>

                <div className="text-center">
                  <p className="font-pixel text-[9px] uppercase text-gold">{prompt.category}</p>
                  <p data-prompt className="mt-1 text-[28px] leading-[1.05] text-white sm:text-[30px]">
                    {prompt.prompt}
                  </p>
                </div>

                {feedback ? (
                  <div className="px-lcd flex min-h-14 flex-col items-center justify-center px-2 py-1 text-center">
                    {feedback.tier === "wrong" ? (
                      <>
                        <span className="text-[24px] leading-none text-[#ff8a96]">
                          {feedback.answer ? `✗ ${feedback.answer}` : "✗ No answer"}
                        </span>
                        <span className="text-[18px] leading-tight text-[#8dffb0]">Deep cut: {deepCut(prompt)}</span>
                      </>
                    ) : (
                      <>
                        <span className="text-[26px] leading-none">✓ {feedback.name}</span>
                        <span className="text-[18px] leading-tight" style={{ color: getTier(feedback.tier).hex }}>
                          {getTier(feedback.tier).name}
                          {feedback.source === "ai" ? " · graded by AI" : ""}
                        </span>
                      </>
                    )}
                  </div>
                ) : (
                  <input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value.slice(0, MAX_LENGTH))}
                    disabled={grading}
                    placeholder={grading ? "Checking..." : "Type your answer"}
                    aria-label="Your answer"
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    enterKeyHint="go"
                    className="px-lcd h-14 w-full px-3 text-center text-[30px] outline-none placeholder:text-[#2f6a44] disabled:opacity-60"
                  />
                )}

                <button
                  type="submit"
                  disabled={!input.trim() || grading || !!feedback}
                  className="px-btn bg-gold py-3 text-[14px] text-ink"
                >
                  {grading ? "GRADING..." : "SUBMIT"}
                </button>
              </form>
            )}

            {phase === "done" && (
              <ResultsPanel modeName="Daily Climb" dateKey={dateKey} tiers={tiers}>
                <ol className="w-full space-y-2 text-left">
                  {picks.map((pick, i) => {
                    const p = prompts[i];
                    const t = getTier(pick.tier);
                    return (
                      <li key={i} className="border-2 border-ink bg-[#14112a] p-2">
                        <p className="text-[17px] leading-tight text-[#8a84b8]">{p?.prompt}</p>
                        <p className="text-[20px] leading-tight">
                          <span style={{ color: t.hex }}>■ </span>
                          {pick.tier === "wrong" ? (
                            <span className="text-[#ff8a96]">{pick.answer || "No answer"}</span>
                          ) : (
                            <span className="text-white">{pick.name}</span>
                          )}
                          <span className="text-[#8a84b8]"> · {t.name}</span>
                        </p>
                        {pick.note && <p className="text-[16px] leading-tight text-[#8a84b8]">{pick.note}</p>}
                        {p && pick.tier !== "corner" && (
                          <p className="text-[16px] leading-tight text-[#c9a7ff]">Deep cut: {deepCut(p)}</p>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </ResultsPanel>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
