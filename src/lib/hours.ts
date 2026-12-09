import { DAYS } from "./constants";
import type { DayKey, StoreHours } from "./types";

const JS_DAY_TO_KEY: DayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + (m || 0);
}

export function formatHHMM(hhmm: string): string {
  const mins = toMinutes(hhmm);
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  const suffix = h < 12 ? "AM" : "PM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${h12} ${suffix}` : `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** Whether the store is open at `at`, using Manila time. Supports closing after midnight. */
export function openStatus(
  hours: StoreHours,
  at: Date = new Date(),
): { open: boolean; label: string } {
  const manila = new Date(at.getTime() + 8 * 60 * 60 * 1000);
  const dayIdx = manila.getUTCDay();
  const nowMins = manila.getUTCHours() * 60 + manila.getUTCMinutes();
  const today = hours[JS_DAY_TO_KEY[dayIdx]];
  const yesterday = hours[JS_DAY_TO_KEY[(dayIdx + 6) % 7]];

  if (yesterday) {
    const o = toMinutes(yesterday.open);
    const c = toMinutes(yesterday.close);
    if (c <= o && nowMins < c) return { open: true, label: `Open until ${formatHHMM(yesterday.close)}` };
  }
  if (today) {
    const o = toMinutes(today.open);
    const c = toMinutes(today.close);
    const overnight = c <= o;
    if (nowMins >= o && (overnight || nowMins < c)) {
      return { open: true, label: `Open until ${formatHHMM(today.close)}` };
    }
    if (nowMins < o) return { open: false, label: `Opens at ${formatHHMM(today.open)}` };
  }
  for (let i = 1; i <= 7; i++) {
    const next = hours[JS_DAY_TO_KEY[(dayIdx + i) % 7]];
    if (next) {
      const day = DAYS.find((d) => d.key === JS_DAY_TO_KEY[(dayIdx + i) % 7])!;
      return { open: false, label: `Opens ${i === 1 ? "tomorrow" : day.short} ${formatHHMM(next.open)}` };
    }
  }
  return { open: false, label: "Hours not set" };
}

export function describeHours(hours: StoreHours): string {
  return DAYS.map((d) => {
    const h = hours[d.key];
    return `${d.short}: ${h ? `${formatHHMM(h.open)}–${formatHHMM(h.close)}` : "Closed"}`;
  }).join("; ");
}
