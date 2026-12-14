"use client";

import { useEffect } from "react";
import { sfx } from "@/lib/sound";
import { getTier, type TierId } from "@/lib/tiers";

type Props = { tier: TierId; top: number; left: number; right: number; wrongLabel?: string };

// The big "VP!" stamp that pops over the tower after each answer.
export default function TierStamp({ tier, top, left, right, wrongLabel = "TIME!" }: Props) {
  const t = getTier(tier);
  const wrong = tier === "wrong";
  useEffect(() => sfx.tier(tier), [tier]);
  return (
    <div className="pointer-events-none absolute z-10 flex flex-col items-center" style={{ top, left, right }}>
      <p
        className="animate-stamp px-outline font-pixel text-[22px] uppercase sm:text-[30px]"
        style={{ color: wrong ? "#ff5a6a" : t.hex }}
      >
        {wrong ? wrongLabel : `${t.name}!`}
      </p>
      {t.points > 0 && (
        <p className="animate-rise px-outline-sm mt-2 font-pixel text-[12px] text-gold">+{t.points / 10} FLOORS</p>
      )}
    </div>
  );
}
