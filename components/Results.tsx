"use client";

import { useState } from "react";
import { formatDateKey } from "@/lib/date";
import { floorReached, getTier, MAX_FLOOR, type TierId } from "@/lib/tiers";

type Props = {
  modeName: string; // "Daily Count" or "Daily Climb"
  dateKey: string;
  tiers: TierId[];
};

export function buildShareText(modeName: string, dateKey: string, tiers: TierId[]): string {
  const floor = floorReached(tiers);
  const squares = tiers.map((t) => getTier(t).emoji).join("");
  const url = typeof window !== "undefined" ? window.location.host : "";
  return `Corner Office · ${modeName} · ${formatDateKey(dateKey)}\nFloor ${floor}/${MAX_FLOOR}\n${squares}\n${url}`;
}

export default function Results({ modeName, dateKey, tiers }: Props) {
  const [copied, setCopied] = useState(false);
  const floor = floorReached(tiers);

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
    <div className="flex w-full max-w-sm flex-col items-center gap-6 text-center">
      <p className="text-sm uppercase tracking-widest text-slate-400">
        {modeName} · {formatDateKey(dateKey)}
      </p>

      <div className="flex items-end gap-4">
        {/* The tower: fills up to the floor you reached */}
        <div className="relative h-40 w-12 overflow-hidden rounded-t-md border border-slate-700 bg-slate-900">
          <div
            className="absolute bottom-0 w-full bg-amber-400 transition-all duration-700"
            style={{ height: `${(floor / MAX_FLOOR) * 100}%` }}
          />
        </div>
        <div className="text-left">
          <p className="text-sm text-slate-400">You reached</p>
          <p className="text-6xl font-bold text-amber-400">Floor {floor}</p>
          <p className="text-sm text-slate-400">out of {MAX_FLOOR}</p>
        </div>
      </div>

      <div className="flex gap-2">
        {tiers.map((id, i) => {
          const tier = getTier(id);
          return (
            <div key={i} title={tier.name} className={`h-9 w-9 rounded ${tier.color}`} />
          );
        })}
      </div>

      <ul className="w-full space-y-1 text-sm">
        {tiers.map((id, i) => (
          <li key={i} className="flex justify-between border-b border-slate-800 py-1">
            <span className="text-slate-400">#{i + 1}</span>
            <span>{getTier(id).name}</span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={share}
        className="w-full rounded-lg bg-amber-400 py-3 font-semibold text-slate-950 hover:bg-amber-300"
      >
        {copied ? "Copied!" : "Share result"}
      </button>
      <p className="text-sm text-slate-500">New problems at midnight Eastern.</p>
    </div>
  );
}
