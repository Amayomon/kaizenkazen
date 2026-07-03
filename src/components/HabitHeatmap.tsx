import { useState, useMemo } from 'react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from 'lucide-react';
import {
  getLast365Days,
  dateToString,
  isTodayDate,
  formatDateShort,
  getMonthLabel,
  WEEK_START,
  getShortWeekdayLabels,
} from '@/lib/dates';
import { startOfWeek } from 'date-fns';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';

interface HabitHeatmapProps {
  activeHabits: { id: string; name: string }[];
  getHabitLogs: (habitId: string) => string[];
}

// GitHub-style cell sizing
const CELL = 11; // px, square side
const GAP = 3; // px, gap between cells
const COL_WIDTH = CELL + GAP;

export function HabitHeatmap({ activeHabits, getHabitLogs }: HabitHeatmapProps) {
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(null);
  const { t, language } = useLanguage();
  const DAY_LABELS = useMemo(() => getShortWeekdayLabels(), [language]);

  const currentHabitId = selectedHabitId || (activeHabits.length > 0 ? activeHabits[0].id : null);
  const habitLogs = currentHabitId ? getHabitLogs(currentHabitId) : [];

  const { weeks, monthLabels } = useMemo(() => {
    const days = getLast365Days();
    const logsSet = new Set(habitLogs);

    const dayData = days.map((date) => {
      const dateStr = dateToString(date);
      return {
        date,
        dateStr,
        isCompleted: logsSet.has(dateStr),
      };
    });

    const weeks: (typeof dayData[0] | null)[][] = [];
    let currentWeek: (typeof dayData[0] | null)[] = [];
    let lastWeekStart: string | null = null;

    dayData.forEach((day) => {
      const ws = dateToString(startOfWeek(day.date, { weekStartsOn: WEEK_START }));
      if (lastWeekStart !== ws) {
        if (currentWeek.length > 0) {
          while (currentWeek.length < 7) currentWeek.unshift(null);
          weeks.push(currentWeek);
        }
        currentWeek = [day];
        lastWeekStart = ws;
      } else {
        currentWeek.push(day);
      }
    });
    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) currentWeek.push(null);
      weeks.push(currentWeek);
    }

    const monthLabels: { label: string; colStart: number }[] = [];
    let lastMonth = '';
    weeks.forEach((week, weekIndex) => {
      const firstValidDay = week.find((d) => d);
      if (firstValidDay) {
        const month = getMonthLabel(firstValidDay.date);
        if (month !== lastMonth) {
          monthLabels.push({ label: month, colStart: weekIndex });
          lastMonth = month;
        }
      }
    });

    return { weeks, monthLabels };
  }, [habitLogs]);

  if (activeHabits.length === 0) return null;

  // Only show Mon (0), Wed (2), Fri (4)
  const visibleDayLabelIndexes = new Set([0, 2, 4]);

  return (
    <Card className="bg-muted/20 border-muted/50 shadow-none">
      <CardHeader className="pb-1 pt-4 px-5">
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground/70">
          <Calendar size={13} className="opacity-60" />
          <Select value={currentHabitId || ''} onValueChange={setSelectedHabitId}>
            <SelectTrigger className="h-7 w-auto min-w-[120px] max-w-[200px] bg-transparent border-none shadow-none text-sm font-medium text-muted-foreground/70 px-1 gap-1">
              <SelectValue placeholder={t('heatmap.selectHabit')} />
            </SelectTrigger>
            <SelectContent>
              {activeHabits.map((habit) => (
                <SelectItem key={habit.id} value={habit.id}>
                  {habit.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-5 pb-4 pt-2">
        <div className="overflow-x-auto">
          <TooltipProvider delayDuration={100}>
            <div className="inline-block">
              {/* Month labels row */}
              <div
                className="relative h-4 text-[10px] text-muted-foreground/50"
                style={{ marginLeft: 20, width: weeks.length * COL_WIDTH }}
              >
                {monthLabels.map(({ label, colStart }, idx) => (
                  <div
                    key={idx}
                    className="absolute top-0"
                    style={{ left: colStart * COL_WIDTH }}
                  >
                    {label}
                  </div>
                ))}
              </div>

              <div className="flex" style={{ gap: GAP }}>
                {/* Day labels column */}
                <div
                  className="flex flex-col"
                  style={{ gap: GAP, width: 20 - GAP }}
                >
                  {DAY_LABELS.map((label, i) => (
                    <div
                      key={i}
                      className="flex items-center text-[9px] text-muted-foreground/40"
                      style={{ height: CELL }}
                    >
                      {visibleDayLabelIndexes.has(i) ? label.slice(0, 2) : ''}
                    </div>
                  ))}
                </div>

                {/* Weeks grid */}
                <div className="flex" style={{ gap: GAP }}>
                  {weeks.map((week, weekIndex) => (
                    <div
                      key={weekIndex}
                      className="flex flex-col"
                      style={{ gap: GAP }}
                    >
                      {week.map((day, dayIndex) => {
                        if (!day) {
                          return (
                            <div
                              key={dayIndex}
                              className="rounded-[2px] bg-transparent"
                              style={{ width: CELL, height: CELL }}
                            />
                          );
                        }

                        const isToday = isTodayDate(day.date);
                        const completedLabel = day.isCompleted
                          ? t('heatmap.completed')
                          : t('heatmap.notCompleted');

                        return (
                          <Tooltip key={day.dateStr}>
                            <TooltipTrigger asChild>
                              <div
                                className={cn(
                                  'rounded-[2px] transition-all cursor-default',
                                  day.isCompleted ? 'bg-primary/50' : 'bg-muted/60',
                                  isToday &&
                                    'ring-1 ring-primary/40 ring-offset-1 ring-offset-background',
                                  'hover:opacity-80'
                                )}
                                style={{ width: CELL, height: CELL }}
                                aria-label={`${formatDateShort(day.date)}: ${completedLabel}`}
                              />
                            </TooltipTrigger>
                            <TooltipContent side="top" className="text-xs">
                              <p className="font-medium">{formatDateShort(day.date)}</p>
                              <p className="text-muted-foreground">
                                {completedLabel}
                                {isToday && ` (${t('heatmap.today')})`}
                              </p>
                            </TooltipContent>
                          </Tooltip>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TooltipProvider>
        </div>
      </CardContent>
    </Card>
  );
}
