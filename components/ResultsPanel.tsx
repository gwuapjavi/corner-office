"use client";

import { useState, type ReactNode } from "react";
import { formatDateKey } from "@/lib/date";
import { floorReached, getTier, MAX_FLOOR, type TierId } from "@/lib/tiers";
import { nextZone, placeForFloor, zoneForFloor } from "@/lib/zones";

type Props = {
  modeName: string; // "Daily Count" or "Daily Climb"
  dateKey: string;
  tiers: TierId[];
  children?: ReactNode; // optional breakdown under the tier row
};

export function buildShareText(modeName: string, dateKey: string, tiers: TierId[]): string {
  const floor = floorReached(tiers);
  const squares = tiers.map((t) => getTier(t).emoji).join("");
  const url = typeof window !== "undefined" ? window.location.host : "";
  return `Corner Office · ${modeName} · ${formatDateKey(dateKey)}\nFloor ${floor}/${MAX_FLOOR} · ${zoneForFloor(floor).title}\n${squares}\n${url}`;
}

export default function ResultsPanel({ modeName, dateKey, tiers, children }: Props) {
  const [copied, setCopied] = useState(false);
  const floor = floorReached(tiers);
  const zone = zoneForFloor(floor);
  const next = nextZone(floor);

  async function share() {
    const text = buildShareText(modeName, dateKey, tiers);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Older browsers: fall back to a hidden text box.
      const box = document.createElement("textarea");
      box.value = text;
      document.body.appendChild(box);
      box.select();
      document.execCommand("copy");
      box.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <p className="font-pixel text-[8px] uppercase tracking-wider text-[#8a84b8]">
        {modeName} · {formatDateKey(dateKey)}
      </p>
      <div className="animate-rise">
        <p className="font-pixel text-[28px] leading-none text-gold">FL {floor}</p>
        <p className="mt-2 font-pixel text-[10px] uppercase text-[#e8e4ff]">{zone.title}</p>
        <p className="text-[20px] uppercase leading-none text-[#8a84b8]">{placeForFloor(floor)}</p>
      </div>

      <div className="flex gap-1.5">
        {tiers.map((id, i) => {
          const tier = getTier(id);
          return (
            <div
              key={i}
              title={`#${i + 1}: ${tier.name}`}
              className="h-8 w-8 border-[3px] border-ink"
              style={{ background: tier.hex, boxShadow: "inset 2px 2px 0 rgba(255,255,255,.35)" }}
            />
          );
        })}
      </div>

      {children}

      <p className="text-[20px] leading-tight text-[#c8c2f0]">
        {next ? (
          <>
            Next promotion: <span className="text-gold">{next.title}</span> at floor {next.from}
          </>
        ) : (
          <>You run the place. See you tomorrow, boss.</>
        )}
      </p>

      <button type="button" onClick={share} className="px-btn w-full bg-gold py-3 text-[12px] text-ink">
        {copied ? "COPIED!" : "SHARE RESULT"}
      </button>
      <p className="text-[18px] text-[#8a84b8]">The elevator resets at midnight ET.</p>
    </div>
  );
}
