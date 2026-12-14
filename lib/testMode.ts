// Test controls (replay, jump to other days). Only on before launch, or when
// running locally, so players never see them. They switch off by themselves at
// midnight Eastern on launch day.

import { getEasternDateKey } from "./date";

const LAUNCH_DAY = "2027-01-11";

export function testToolsOn(): boolean {
  return process.env.NODE_ENV === "development" || getEasternDateKey() < LAUNCH_DAY;
}

// The day to play: ?day=YYYY-MM-DD when test tools are on, otherwise today.
export function playDateKey(): string {
  if (testToolsOn()) {
    const day = new URLSearchParams(window.location.search).get("day");
    if (day && /^\d{4}-\d{2}-\d{2}$/.test(day)) return day;
  }
  return getEasternDateKey();
}

export function shiftDay(dateKey: string, days: number): string {
  const d = new Date(`${dateKey}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
