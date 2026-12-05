export type DayPhase = 'morning' | 'day' | 'evening';

// Ráno 5–10, den 10–20, večer 20–5 (místní čas zařízení)
export function getAutoPhase(date: Date = new Date()): DayPhase {
  const h = date.getHours();
  if (h >= 5 && h < 10) return 'morning';
  if (h >= 10 && h < 20) return 'day';
  return 'evening';
}
