import { useMemo } from 'react';
import { useHabits } from '@/hooks/useHabits';
import { getWeekDays, dateToString, formatLocaleDate } from '@/lib/dates';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';
import { useLanguage } from '@/i18n/LanguageContext';

interface WeeklySummaryProps {
  weekStart: Date;
}

export function WeeklySummary({ weekStart }: WeeklySummaryProps) {
  const { activeHabits, isHabitCompleted } = useHabits();
  const weekDays = getWeekDays(weekStart);
  const { t } = useLanguage();

  const summary = useMemo(() => {
    let totalCompleted = 0;
    const totalPossible = activeHabits.length * 7;
    const dayCompletions: Record<string, { date: Date; count: number }> = {};

    weekDays.forEach((day) => {
      const dateStr = dateToString(day);
      const dayKey = format(day, 'EEEE');
      let dayCount = 0;

      activeHabits.forEach((habit) => {
        if (isHabitCompleted(habit.id, dateStr)) {
          totalCompleted++;
          dayCount++;
        }
      });

      dayCompletions[dayKey] = { date: day, count: dayCount };
    });

    let mostSkippedDay: Date | null = null;
    let minCompletions = Infinity;
    Object.values(dayCompletions).forEach(({ date, count }) => {
      if (count < minCompletions) {
        minCompletions = count;
        mostSkippedDay = date;
      }
    });

    let maxCompletions = -1;
    Object.values(dayCompletions).forEach(({ count }) => {
      if (count > maxCompletions) maxCompletions = count;
    });

    return {
      totalCompleted,
      totalPossible,
      mostSkippedDay,
      allSame: minCompletions === maxCompletions,
    };
  }, [activeHabits, weekDays, isHabitCompleted]);

  if (activeHabits.length === 0) {
    return (
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium">{t('summary.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{t('summary.noHabits')}</p>
        </CardContent>
      </Card>
    );
  }

  const skippedLabel = summary.mostSkippedDay
    ? formatLocaleDate(summary.mostSkippedDay, { weekday: 'long' })
    : null;

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-medium">{t('summary.title')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-wider text-muted-foreground/60">{t('summary.pattern')}</p>
          {summary.totalCompleted === 0 ? (
            <p className="text-sm text-foreground/80 leading-relaxed">
              {t('summary.noRecords')}
            </p>
          ) : summary.allSame ? (
            <p className="text-sm text-foreground/80 leading-relaxed">
              {t('summary.even')}
            </p>
          ) : (
            <p className="text-sm text-foreground/80 leading-relaxed">
              {t('summary.skipped', { day: skippedLabel || '' })}
            </p>
          )}
        </div>

        {summary.totalCompleted > 0 && !summary.allSame && skippedLabel && (
          <div className="space-y-1 pt-2 border-t border-border/30">
            <p className="text-xs uppercase tracking-wider text-muted-foreground/60">{t('summary.direction')}</p>
            <p className="text-sm text-foreground/80 leading-relaxed">
              {t('summary.focusNext', { day: skippedLabel })}
            </p>
          </div>
        )}

        <p className="text-[11px] text-muted-foreground/40 pt-1">
          {t('summary.countOf', { completed: summary.totalCompleted, total: summary.totalPossible })}
        </p>
      </CardContent>
    </Card>
  );
}
