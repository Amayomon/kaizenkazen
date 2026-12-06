export type DayPhase = 'morning' | 'day' | 'evening';

/** Začátky fází v minutách od půlnoci. Večer trvá až do dalšího rána. */
export interface PhaseTimes {
  morning: number;
  day: number;
  evening: number;
}

// Výchozí: ráno 5–10, den 10–20, večer 20–5
export const DEFAULT_PHASE_TIMES: PhaseTimes = { morning: 300, day: 600, evening: 1200 };

export function isValidPhaseTimes(t: PhaseTimes): boolean {
  return t.morning >= 0 && t.morning < t.day && t.day < t.evening && t.evening < 1440;
}

export function getAutoPhase(date: Date = new Date(), times: PhaseTimes = DEFAULT_PHASE_TIMES): DayPhase {
  const m = date.getHours() * 60 + date.getMinutes();
  if (m >= times.morning && m < times.day) return 'morning';
  if (m >= times.day && m < times.evening) return 'day';
  return 'evening';
}

/** "05:30" → 330 */
export function parseTime(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h > 23 || m > 59) return null;
  return h * 60 + m;
}

/** 330 → "05:30" (pro <input type="time">) */
export function toTimeInput(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

/** 300 → "5", 330 → "5:30" (krátký popisek v přepínači) */
export function shortTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? String(h) : `${h}:${String(m).padStart(2, '0')}`;
}

export function phaseRange(phase: DayPhase, times: PhaseTimes): string {
  const [from, to] =
    phase === 'morning' ? [times.morning, times.day]
    : phase === 'day' ? [times.day, times.evening]
    : [times.evening, times.morning];
  return `${shortTime(from)}–${shortTime(to)}`;
}
