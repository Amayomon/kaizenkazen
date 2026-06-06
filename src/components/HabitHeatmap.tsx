import { useState, useMemo } from 'react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from 'lucide-react';
import { getLast8Weeks, dateToString, isTodayDate, formatDateShort, WEEK_START, getShortWeekdayLabels } from '@/lib/dates';
import { startOfWeek } from 'date-fns';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';

interface HabitHeatmapProps {
  activeHabits: { id: string; name: string }[];
  getHabitLogs: (habitId: string) => string[];
}

export function HabitHeatmap({ activeHabits, getHabitLogs }: HabitHeatmapProps) {
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(null);
  const { t, language } = useLanguage();
  const DAY_LABELS = useMemo(() => getShortWeekdayLabels(), [language]);

  const currentHabitId = selectedHabitId || (activeHabits.length > 0 ? activeHabits[0].id : null);
  const habitLogs = currentHabitId ? getHabitLogs(currentHabitId) : [];

  const { weeks, stats } = useMemo(() => {
    const days = getLast8Weeks();
    const logsSet = new Set(habitLogs);

    const dayData = days.map(date => {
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

    const completedDays = dayData.filter(d => d.isCompleted).length;
    return { weeks, stats: { completedDays, totalDays: dayData.length } };
  }, [habitLogs]);

  if (activeHabits.length === 0) return null;

  return (
    <Card className="bg-muted/20 border-muted/50 shadow-none">
      <CardHeader className="pb-1 pt-4 px-5">
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground/70">
          <Calendar size={13} className="opacity-60" />
          <Select
            value={currentHabitId || ''}
            onValueChange={setSelectedHabitId}
          >
            <SelectTrigger className="h-7 w-auto min-w-[120px] max-w-[200px] bg-transparent border-none shadow-none text-sm font-medium text-muted-foreground/70 px-1 gap-1">
              <SelectValue placeholder={t('heatmap.selectHabit')} />
            </SelectTrigger>
            <SelectContent>
              {activeHabits.map(habit => (
                <SelectItem key={habit.id} value={habit.id}>
                  {habit.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="text-[10px] font-normal ml-auto text-muted-foreground/40">
            {stats.completedDays}/{stats.totalDays}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-5 pb-4 pt-2">
        <TooltipProvider delayDuration={100}>
          <div className="flex gap-1">
            <div className="flex flex-col gap-1 mr-1.5">
              {DAY_LABELS.map((label, i) => (
                <div
                  key={i}
                  className="w-3 h-3 flex items-center justify-center text-[9px] text-muted-foreground/40"
                >
                  {label.slice(0, 2)}
                </div>
              ))}
            </div>

            <div className="flex gap-1 flex-1 justify-end">
              {weeks.map((week, weekIndex) => (
                <div key={weekIndex} className="flex flex-col gap-1">
                  {week.map((day, dayIndex) => {
                    if (!day) {
                      return (
                        <div
                          key={dayIndex}
                          className="w-3 h-3 rounded-[4px] bg-transparent"
                        />
                      );
                    }

                    const isToday = isTodayDate(day.date);
                    const completedLabel = day.isCompleted ? t('heatmap.completed') : t('heatmap.notCompleted');

                    return (
                      <Tooltip key={day.dateStr}>
                        <TooltipTrigger asChild>
                          <div
                            className={cn(
                              'w-3 h-3 rounded-[4px] transition-all cursor-default',
                              day.isCompleted
                                ? 'bg-primary/50'
                                : 'bg-muted/60',
                              isToday && 'ring-1 ring-primary/40 ring-offset-1 ring-offset-background',
                              'hover:opacity-80'
                            )}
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
        </TooltipProvider>
      </CardContent>
    </Card>
  );
}
