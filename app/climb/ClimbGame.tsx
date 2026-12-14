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
import { DEPTHS, listedAnswers, normalize } from "@/lib/climb/match";
import { playDateKey, testToolsOn } from "@/lib/testMode";
import TestBar from "@/components/TestBar";
import { sfx } from "@/lib/sound";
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

// Every accepted answer for a question, grouped by tier (deepest first), for the results screen.
function AnswerKey({ prompt, hit }: { prompt: ClimbPrompt; hit: string }) {
  const all = listedAnswers(prompt);
  return (
    <ul className="mt-1 space-y-[2px] border-t-2 border-ink pt-1">
      {[...DEPTHS].reverse().map((d) => {
        const names = all.filter((a) => a.depth === d).map((a) => a.display);
        if (!names.length) return null;
        const t = getTier(d);
        return (
          <li key={d} className="flex gap-2 text-[16px] leading-tight">
            <span className="w-[74px] shrink-0 font-pixel text-[7px] uppercase leading-[16px]" style={{ color: t.hex }}>
              ■ {t.id === "corner" ? "Corner" : t.name}
            </span>
            <span className="text-[#c8c3ec]">
              {names.map((n, i) => (
                <span key={n}>
                  {i > 0 && ", "}
                  <span className={n === hit ? "text-white underline decoration-2 underline-offset-2" : ""}>{n}</span>
                </span>
              ))}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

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
  const [miss, setMiss] = useState<{ text: string; offline: boolean; why?: string } | null>(null);
  const [tries, setTries] = useState<string[]>([]);

  const startedAt = useRef(0);
  const answered = useRef(false); // this question is over
  const gradingNow = useRef(false);
  const timeUp = useRef(false);
  const triesRef = useRef<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const insets = useInsets(containerRef, panelRef, HUD_HEIGHT);

  const tiers = picks.map((p) => p.tier);
  const towerFloor = floorReached(tiers);

  useEffect(() => {
    const key = playDateKey();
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
    setMiss(null);
    setTries([]);
    triesRef.current = [];
    answered.current = false;
    gradingNow.current = false;
    timeUp.current = false;
    startedAt.current = performance.now();
    setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  const start = useCallback(() => {
    sfx.start();
    setPicks([]);
    setIndex(0);
    setPhase("playing");
    beginQuestion();
  }, [beginQuestion]);

  const finish = useCallback((pick: ClimbPick) => {
    if (answered.current) return;
    answered.current = true;
    const result = { ...pick, tries: triesRef.current.filter((t) => t !== pick.answer || pick.tier === "wrong") };
    setFeedback(result);
    setPicks((p) => [...p, result]);
  }, []);

  const timeOut = useCallback(() => {
    const last = triesRef.current.at(-1) ?? "";
    finish({ answer: last, tier: "wrong", name: "", note: "", source: "none" });
  }, [finish]);

  // Guess as many times as you want until the clock runs out. The first right answer ends the question.
  // The clock keeps running while a guess is being checked.
  const submit = useCallback(
    async (text: string) => {
      const typed = text.trim();
      if (!typed || answered.current || gradingNow.current || !prompts[index]) return;
      const n = normalize(typed);
      const missed = () => {
        setInput("");
        sfx.wrong();
        // Replay the shake without re-creating the input, so the phone keyboard stays open.
        const el = inputRef.current;
        if (el) {
          el.classList.remove("animate-shake");
          void el.offsetWidth;
          el.classList.add("animate-shake");
          el.focus();
        }
      };
      if (triesRef.current.some((t) => normalize(t) === n)) return missed(); // already tried that

      triesRef.current = [...triesRef.current, typed];
      setTries(triesRef.current);
      gradingNow.current = true;
      setGrading(true);
      const pick = await gradeAnswer(prompts[index], typed);
      gradingNow.current = false;
      setGrading(false);
      if (answered.current) return;

      if (pick.tier !== "wrong") return finish(pick);
      setMiss({ text: typed, offline: !!pick.offline, why: pick.why });
      if (pick.offline) triesRef.current = triesRef.current.slice(0, -1); // let them retry it
      missed();
      if (timeUp.current) timeOut();
    },
    [prompts, index, finish, timeOut],
  );

  // Countdown. If a guess is still being checked when time runs out, it gets to finish.
  useEffect(() => {
    if (phase !== "playing" || feedback) return;
    const id = setInterval(() => {
      const left = Math.max(0, CLIMB_TIME_LIMIT - (performance.now() - startedAt.current) / 1000);
      setRemaining(left);
      if (left <= 0 && !timeUp.current) {
        timeUp.current = true;
        if (!gradingNow.current) timeOut();
      }
    }, 100);
    return () => clearInterval(id);
  }, [phase, feedback, timeOut]);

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

      {feedback && phase === "playing" && (
        <TierStamp
          key={index}
          tier={feedback.tier}
          top={HUD_HEIGHT + 12}
          left={insets.left}
          right={insets.right}
          wrongLabel="TIME!"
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
                  {PROMPTS_PER_DAY} IB technicals. {CLIMB_TIME_LIMIT} seconds each. Guess as many times as you want.
                </p>
                <p className="text-[18px] leading-tight text-[#8a84b8]">
                  Your first right answer locks in. The deeper the cut, the higher you go. The answer everyone says
                  gets you the mailroom.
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
                  submit(input);
                }}
              >
                <div className="flex gap-[3px]" aria-label={`${secondsLeft} seconds left`}>
                  {Array.from({ length: CLIMB_TIME_LIMIT / 2 }, (_, i) => (
                    <div
                      key={i}
                      className={`h-3 flex-1 border-2 border-ink ${secondsLeft <= 6 && i < blocksLeft && !feedback ? "animate-blink" : ""}`}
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
                        <span className="text-[24px] leading-none text-[#ff8a96]">✗ Time&apos;s up</span>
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
                  <div>
                  <input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value.slice(0, MAX_LENGTH))}
                    placeholder={grading ? "Checking..." : tries.length ? "Try again" : "Type your answer"}
                    aria-label="Your answer"
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    enterKeyHint="go"
                    className="px-lcd h-14 w-full px-3 text-center text-[30px] outline-none placeholder:text-[#2f6a44]"
                  />
                  <p className="mt-1 min-h-5 text-center text-[18px] leading-5" aria-live="polite">
                    {grading ? (
                      <span className="text-[#8a84b8]">Checking...</span>
                    ) : miss ? (
                      <span className="text-[#ff8a96]">
                        ✗ {miss.text}
                        {miss.offline ? (testToolsOn() && miss.why ? ` (grader: ${miss.why})` : " (grader offline, try another)") : ""}
                        {tries.length > 1 ? ` · ${tries.length} tries` : ""}
                      </span>
                    ) : null}
                  </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!input.trim() || grading || !!feedback}
                  onMouseDown={(e) => e.preventDefault() /* keep the phone keyboard open */}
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
                            <span className="text-[#ff8a96]">{pick.tries?.length ? "Out of time" : "No answer"}</span>
                          ) : (
                            <span className="text-white">{pick.name}</span>
                          )}
                          <span className="text-[#8a84b8]"> · {t.name}</span>
                        </p>
                        {pick.tries && pick.tries.length > 0 && (
                          <p className="text-[16px] leading-tight text-[#8a84b8]">
                            Tried: <span className="text-[#ff8a96]">{pick.tries.join(", ")}</span>
                          </p>
                        )}
                        {pick.note && <p className="text-[16px] leading-tight text-[#8a84b8]">{pick.note}</p>}
                        {p && <AnswerKey prompt={p} hit={pick.source === "list" ? pick.name : ""} />}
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
