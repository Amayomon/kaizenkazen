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
import { useIsMobile } from '@/hooks/use-mobile';

const MOBILE_WEEKS = 26; // na mobilu půl roku, ať jsou buňky čitelné

interface HabitHeatmapProps {
  activeHabits: { id: string; name: string }[];
  getHabitLogs: (habitId: string) => string[];
}

export function HabitHeatmap({ activeHabits, getHabitLogs }: HabitHeatmapProps) {
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(null);
  const { t, language } = useLanguage();
  const DAY_LABELS = useMemo(() => getShortWeekdayLabels(), [language]);
  const isMobile = useIsMobile();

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

    const allWeeks: (typeof dayData[0] | null)[][] = [];
    let currentWeek: (typeof dayData[0] | null)[] = [];
    let lastWeekStart: string | null = null;

    dayData.forEach((day) => {
      const ws = dateToString(startOfWeek(day.date, { weekStartsOn: WEEK_START }));
      if (lastWeekStart !== ws) {
        if (currentWeek.length > 0) {
          while (currentWeek.length < 7) currentWeek.unshift(null);
          allWeeks.push(currentWeek);
        }
        currentWeek = [day];
        lastWeekStart = ws;
      } else {
        currentWeek.push(day);
      }
    });
    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) currentWeek.push(null);
      allWeeks.push(currentWeek);
    }

    const weeks = isMobile ? allWeeks.slice(-MOBILE_WEEKS) : allWeeks;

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
  }, [habitLogs, isMobile]);

  if (activeHabits.length === 0) return null;

  const visibleDayLabelIndexes = new Set([0, 2, 4]); // Mon, Wed, Fri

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
        {/* Fallback horizontal scroll only for very narrow screens */}
        <div className="overflow-x-auto">
          <TooltipProvider delayDuration={100}>
            <div
              className="grid w-full"
              style={{
                gridTemplateColumns: `1.25rem repeat(${weeks.length}, minmax(4px, 1fr))`,
                gridTemplateRows: `0.9rem repeat(7, auto)`,
                columnGap: isMobile ? '3px' : '2px',
                rowGap: isMobile ? '3px' : '2px',
                minWidth: `${weeks.length * 4 + 20}px`,
              }}
            >
              {/* Month labels (row 1) */}
              {monthLabels.map(({ label, colStart }, idx) => (
                <div
                  key={`m-${idx}`}
                  className="text-[10px] text-muted-foreground/50 whitespace-nowrap leading-none"
                  style={{ gridColumn: colStart + 2, gridRow: 1 }}
                >
                  {label}
                </div>
              ))}

              {/* Day labels (col 1, rows 2-8) */}
              {DAY_LABELS.map((label, i) => (
                <div
                  key={`d-${i}`}
                  className="relative"
                  style={{ gridColumn: 1, gridRow: i + 2 }}
                >
                  {/* absolutně, aby popisek neovlivňoval výšku řádku */}
                  <span className="absolute inset-y-0 left-0 flex items-center text-[9px] leading-none text-muted-foreground/40">
                    {visibleDayLabelIndexes.has(i) ? label.slice(0, 2) : ''}
                  </span>
                </div>
              ))}

              {/* Cells */}
              {weeks.map((week, weekIndex) =>
                week.map((day, dayIndex) => {
                  const gridColumn = weekIndex + 2;
                  const gridRow = dayIndex + 2;

                  if (!day) {
                    return (
                      <div
                        key={`e-${weekIndex}-${dayIndex}`}
                        className="aspect-square rounded-[2px] bg-transparent"
                        style={{ gridColumn, gridRow }}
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
                            'aspect-square rounded-[2px] transition-all cursor-default',
                            day.isCompleted ? 'bg-primary/50' : 'bg-muted/60',
                            isToday &&
                              'ring-1 ring-primary/40 ring-offset-1 ring-offset-background',
                            'hover:opacity-80'
                          )}
                          style={{ gridColumn, gridRow }}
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
                })
              )}
            </div>
          </TooltipProvider>
        </div>
      </CardContent>
    </Card>
  );
}
