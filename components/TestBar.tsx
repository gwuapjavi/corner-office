"use client";

import { formatDateKey, getEasternDateKey } from "@/lib/date";
import { shiftDay, testToolsOn } from "@/lib/testMode";

// Small pre-launch strip for testing: replay the day or jump to other days.
export default function TestBar({ dateKey, storageKey }: { dateKey: string; storageKey: string }) {
  if (!dateKey || !testToolsOn()) return null;
  const go = (day: string) => {
    const url = new URL(window.location.href);
    if (day === getEasternDateKey()) url.searchParams.delete("day");
    else url.searchParams.set("day", day);
    window.location.assign(url.toString());
  };
  const btn = "px-btn bg-[#2b2552] px-2 py-1 text-[9px] text-[#e8e4ff]";
  return (
    <div className="fixed left-2 top-[68px] z-30 flex items-center gap-1 font-pixel">
      <span className="bg-[#ff5a6a] px-1 py-[3px] text-[8px] text-white">TEST</span>
      <button type="button" className={btn} onClick={() => go(shiftDay(dateKey, -1))} aria-label="Previous day">
        ◀
      </button>
      <span className="px-led px-2 py-[3px] text-[9px] text-[#e8e4ff]">{formatDateKey(dateKey)}</span>
      <button type="button" className={btn} onClick={() => go(shiftDay(dateKey, 1))} aria-label="Next day">
        ▶
      </button>
      <button
        type="button"
        className={btn}
        onClick={() => {
          localStorage.removeItem(storageKey);
          go(dateKey);
        }}
      >
        ↺ REPLAY
      </button>
    </div>
  );
}
