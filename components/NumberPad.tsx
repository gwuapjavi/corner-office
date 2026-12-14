"use client";

type Props = {
  onDigit: (d: string) => void;
  onBackspace: () => void;
  onSubmit: () => void;
  disabled?: boolean;
};

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "back", "0", "enter"] as const;

export default function NumberPad({ onDigit, onBackspace, onSubmit, disabled }: Props) {
  return (
    <div className="grid w-full max-w-xs grid-cols-3 gap-2">
      {KEYS.map((key) => {
        const isEnter = key === "enter";
        const isBack = key === "back";
        return (
          <button
            key={key}
            type="button"
            disabled={disabled}
            aria-label={isEnter ? "Submit" : isBack ? "Delete" : key}
            onClick={() => (isEnter ? onSubmit() : isBack ? onBackspace() : onDigit(key))}
            className={`h-14 touch-manipulation rounded-lg text-2xl font-semibold transition active:scale-95 disabled:opacity-40 ${
              isEnter
                ? "bg-amber-400 text-slate-950 hover:bg-amber-300"
                : "bg-slate-800 text-slate-100 hover:bg-slate-700"
            }`}
          >
            {isEnter ? "✓" : isBack ? "⌫" : key}
          </button>
        );
      })}
    </div>
  );
}
