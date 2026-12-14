// Today's date in New York, as "YYYY-MM-DD". The game resets at midnight Eastern,
// so this string is the "puzzle number": same string = same prompts for everyone.
export function getEasternDateKey(now: Date = new Date()): string {
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

// "2026-12-14" -> "Dec 14"
export function formatDateKey(dateKey: string): string {
  return new Date(`${dateKey}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
