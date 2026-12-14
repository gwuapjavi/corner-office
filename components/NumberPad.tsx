"use client";

import { sfx } from "@/lib/sound";

type Props = {
  onDigit: (d: string) => void;
  onBackspace: () => void;
  onSubmit: () => void;
  disabled?: boolean;
};

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "back", "0", "enter"] as const;

export default function NumberPad({ onDigit, onBackspace, onSubmit, disabled }: Props) {
  return (
    <div className="grid w-full grid-cols-3 gap-2">
      {KEYS.map((key) => {
        const isEnter = key === "enter";
        const isBack = key === "back";
        return (
          <button
            key={key}
            type="button"
            disabled={disabled}
            aria-label={isEnter ? "Submit" : isBack ? "Delete" : key}
            onClick={() => {
              if (!isEnter) sfx.click();
              if (isEnter) onSubmit();
              else if (isBack) onBackspace();
              else onDigit(key);
            }}
            className={`px-btn h-11 text-[16px] sm:h-12 sm:text-[18px] ${
              isEnter
                ? "bg-gold text-ink"
                : isBack
                  ? "bg-[#5a2a3a] text-[#ffd0d8]"
                  : "bg-[#2b2552] text-[#e8e4ff]"
            }`}
          >
            {isEnter ? "OK" : isBack ? "◀" : key}
          </button>
        );
      })}
    </div>
  );
}
