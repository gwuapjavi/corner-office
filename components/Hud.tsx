"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { isMuted, onMuteChange, setMuted, sfx } from "@/lib/sound";
import { placeForFloor, zoneForFloor } from "@/lib/zones";

type Props = {
  floor: number; // what the elevator display shows right now
  climbing: boolean;
  right?: ReactNode;
};

// Top bar styled like an elevator's floor indicator.
export default function Hud({ floor, climbing, right }: Props) {
  const zone = zoneForFloor(floor);

  // Blip for each floor passed, ding when the elevator stops.
  const prev = useRef({ floor, climbing });
  useEffect(() => {
    const p = prev.current;
    if (climbing && floor > p.floor) sfx.floor(floor);
    if (p.climbing && !climbing) sfx.ding();
    prev.current = { floor, climbing };
  }, [floor, climbing]);
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start gap-2 p-2 sm:p-3">
      <Link
        href="/"
        aria-label="Back to lobby"
        className="px-btn pointer-events-auto flex h-11 w-11 shrink-0 items-center justify-center bg-[#2b2552] text-[12px] text-[#e8e4ff]"
      >
        ◀
      </Link>
      <div className="px-led flex h-11 shrink-0 items-center gap-2 px-2 font-pixel">
        <span className="text-[8px] text-[#a07a1a]">FL</span>
        <span className="w-[3ch] text-right text-[18px] tabular-nums">{floor === 0 ? "B1" : floor}</span>
        <span className={`text-[10px] ${climbing ? "animate-blink" : "opacity-20"}`}>▲</span>
      </div>
      <div className="min-w-0 flex-1 pt-0.5 leading-none">
        <p className="px-outline-sm truncate font-pixel text-[10px] uppercase text-gold sm:text-[12px]">{zone.short}</p>
        <p className="px-outline-sm truncate text-[20px] uppercase text-[#e8e4ff]">{placeForFloor(floor)}</p>
      </div>
      {right}
      <MuteButton />
    </div>
  );
}

function MuteButton() {
  const [muted, setMutedState] = useState(false);
  useEffect(() => {
    const sync = () => setMutedState(isMuted());
    sync();
    return onMuteChange(sync);
  }, []);
  return (
    <button
      type="button"
      onClick={() => {
        setMuted(!muted);
        if (muted) setTimeout(() => sfx.click(), 0);
      }}
      aria-label={muted ? "Turn sound on" : "Turn sound off"}
      aria-pressed={!muted}
      className="px-btn pointer-events-auto relative flex h-11 w-11 shrink-0 items-center justify-center bg-[#2b2552] text-[16px] text-[#e8e4ff]"
    >
      <span className={muted ? "opacity-40" : ""}>♪</span>
      {muted && <span className="absolute h-[3px] w-6 rotate-45 bg-[#ff5a6a]" />}
    </button>
  );
}
