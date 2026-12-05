import { format, startOfWeek, endOfWeek, eachDayOfInterval, subDays, isToday, isSameDay, parseISO, differenceInDays, startOfDay } from 'date-fns';
import { getCurrentLanguage } from '@/i18n/runtime';
import { LOCALES } from '@/i18n/translations';

function currentLocale(): string {
  return LOCALES[getCurrentLanguage()] || 'cs-CZ';
}

export function formatLocaleDate(
  date: Date | string,
  options: Intl.DateTimeFormatOptions,
  localeOverride?: string,
): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return new Intl.DateTimeFormat(localeOverride || currentLocale(), options).format(d);
}

export function getMonthName(monthIndex0: number, localeOverride?: string): string {
  const d = new Date(2024, monthIndex0, 1);
  return new Intl.DateTimeFormat(localeOverride || currentLocale(), { month: 'long' }).format(d);
}

// Returns the 7 short weekday labels starting from Monday, in the current locale.
export function getShortWeekdayLabels(localeOverride?: string): string[] {
  // Jan 1, 2024 is a Monday.
  const monday = new Date(2024, 0, 1);
  const fmt = new Intl.DateTimeFormat(localeOverride || currentLocale(), { weekday: 'short' });
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return fmt.format(d);
  });
}

// Timezone: Europe/Prague (CET/CEST)
// Week starts on Monday

export const TIMEZONE = 'Europe/Prague';
export const WEEK_START = 1; // Monday = 1

export function getToday(): Date {
  return new Date();
}

export function getTodayDateString(): string {
  return format(getToday(), 'yyyy-MM-dd');
}

export function getWeekStart(date: Date = getToday()): Date {
  return startOfWeek(date, { weekStartsOn: WEEK_START });
}

export function getWeekEnd(date: Date = getToday()): Date {
  return endOfWeek(date, { weekStartsOn: WEEK_START });
}

export function getWeekDays(date: Date = getToday()): Date[] {
  return eachDayOfInterval({
    start: getWeekStart(date),
    end: getWeekEnd(date),
  });
}

export function getWeekStartString(date: Date = getToday()): string {
  return format(getWeekStart(date), 'yyyy-MM-dd');
}

export function getLast30Days(): Date[] {
  const today = getToday();
  return eachDayOfInterval({
    start: subDays(today, 29),
    end: today,
  });
}

export function formatDateShort(date: Date | string): string {
  return formatLocaleDate(date, { month: 'short', day: 'numeric' });
}

export function formatDayName(date: Date): string {
  return formatLocaleDate(date, { weekday: 'short' });
}

export function formatDayNumber(date: Date): string {
  return format(date, 'd');
}

export function formatHeaderDate(date: Date | string): string {
  return formatLocaleDate(date, { weekday: 'short', day: 'numeric', month: 'numeric' });
}

export function formatFullDate(date: Date | string): string {
  return formatLocaleDate(date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

export function formatWeekRange(date: Date): string {
  const start = getWeekStart(date);
  const end = getWeekEnd(date);
  const startStr = formatLocaleDate(start, { month: 'short', day: 'numeric' });
  const endStr = formatLocaleDate(end, { month: 'short', day: 'numeric', year: 'numeric' });
  return `${startStr} – ${endStr}`;
}

export function isTodayDate(date: Date | string): boolean {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isToday(d);
}

export function isSameDayDate(date1: Date | string, date2: Date | string): boolean {
  const d1 = typeof date1 === 'string' ? parseISO(date1) : date1;
  const d2 = typeof date2 === 'string' ? parseISO(date2) : date2;
  return isSameDay(d1, d2);
}

export function dateToString(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function calculateStreak(completedDates: string[]): number {
  if (completedDates.length === 0) return 0;
  
  const sortedDates = [...completedDates].sort().reverse();
  const today = startOfDay(getToday());
  
  let streak = 0;
  let currentDate = today;
  
  for (const dateStr of sortedDates) {
    const date = startOfDay(parseISO(dateStr));
    const diff = differenceInDays(currentDate, date);
    
    if (diff === 0 || (diff === 1 && streak === 0)) {
      streak++;
      currentDate = date;
    } else if (diff > 1) {
      break;
    }
  }
  
  return streak;
}

export function calculateCompletionRate(completedCount: number, totalDays: number): number {
  if (totalDays === 0) return 0;
  return Math.round((completedCount / totalDays) * 100);
}

export function getLast365Days(): Date[] {
  const today = getToday();
  return eachDayOfInterval({
    start: subDays(today, 364),
    end: today,
  });
}

export function getLast8Weeks(): Date[] {
  const today = getToday();
  // Get the end of the current week (Sunday)
  const weekEnd = endOfWeek(today, { weekStartsOn: WEEK_START });
  // Go back 8 weeks (56 days) from the start of this week
  const weekStart = startOfWeek(subDays(weekEnd, 55), { weekStartsOn: WEEK_START });
  
  return eachDayOfInterval({
    start: weekStart,
    end: weekEnd,
  });
}

export function getLast8WeeksStartDate(): string {
  const today = getToday();
  const weekEnd = endOfWeek(today, { weekStartsOn: WEEK_START });
  const weekStart = startOfWeek(subDays(weekEnd, 55), { weekStartsOn: WEEK_START });
  return format(weekStart, 'yyyy-MM-dd');
}

export function getWeekNumber(date: Date): number {
  const start = startOfWeek(date, { weekStartsOn: WEEK_START });
  const yearStart = startOfWeek(new Date(date.getFullYear(), 0, 1), { weekStartsOn: WEEK_START });
  return Math.floor(differenceInDays(start, yearStart) / 7);
}

export function getMonthLabel(date: Date): string {
  return formatLocaleDate(date, { month: 'short' });
}

