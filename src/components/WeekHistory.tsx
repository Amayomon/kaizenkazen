import { useMemo } from 'react';
import { useHabits } from '@/hooks/useHabits';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getWeekDays, getWeekStart, dateToString, formatWeekRange } from '@/lib/dates';
import { subWeeks } from 'date-fns';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';

interface WeekHistoryProps {
  currentWeekStart: string;
  onSelectWeek: (date: Date) => void;
}

interface WeekEntry {
  date: Date;
  weekStart: string;
  label: string;
  consistency: number;
}

export function WeekHistory({ currentWeekStart, onSelectWeek }: WeekHistoryProps) {
  const { activeHabits, isHabitCompleted } = useHabits();
  const { t } = useLanguage();

  const weeks = useMemo((): WeekEntry[] => {
    const now = new Date();
    const entries: WeekEntry[] = [];

    // Show last 12 weeks
    for (let i = 0; i < 12; i++) {
      const weekDate = subWeeks(now, i);
      const weekStartDate = getWeekStart(weekDate);
      const weekStartStr = dateToString(weekStartDate);
      const weekDays = getWeekDays(weekStartDate);

      let completed = 0;
      const total = activeHabits.length * 7;

      if (total > 0) {
        weekDays.forEach(day => {
          const dayStr = dateToString(day);
          activeHabits.forEach(habit => {
            if (isHabitCompleted(habit.id, dayStr)) {
              completed++;
            }
          });
        });
      }

      const consistency = total > 0 ? Math.round((completed / total) * 100) : 0;

      entries.push({
        date: weekStartDate,
        weekStart: weekStartStr,
        label: formatWeekRange(weekStartDate),
        consistency,
      });
    }

    return entries;
  }, [activeHabits, isHabitCompleted]);

  if (activeHabits.length === 0) {
    return null;
  }

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-medium">{t('history.title')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        {weeks.map(week => {
          const isSelected = week.weekStart === currentWeekStart;

          return (
            <button
              key={week.weekStart}
              onClick={() => onSelectWeek(week.date)}
              className={cn(
                'w-full flex items-center justify-between py-2.5 px-3 rounded-md text-left transition-colors',
                isSelected
                  ? 'bg-primary/10 text-foreground'
                  : 'hover:bg-muted/50 text-muted-foreground'
              )}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <ConsistencyDot consistency={week.consistency} />
                <span className={cn(
                  'text-sm truncate',
                  isSelected && 'font-medium text-foreground'
                )}>
                  {week.label}
                </span>
              </div>
              <span className={cn(
                'text-xs tabular-nums shrink-0 ml-3',
                isSelected ? 'text-foreground/70' : 'text-muted-foreground/60'
              )}>
                {week.consistency}%
              </span>
            </button>
          );
        })}
      </CardContent>
    </Card>
  );
}

function ConsistencyDot({ consistency }: { consistency: number }) {
  let colorClass: string;

  if (consistency < 30) {
    colorClass = 'bg-destructive/70';
  } else if (consistency < 70) {
    colorClass = 'bg-yellow-500/70';
  } else {
    colorClass = 'bg-emerald-500/70';
  }

  return (
    <span className={cn('w-2 h-2 rounded-full shrink-0', colorClass)} />
  );
}
