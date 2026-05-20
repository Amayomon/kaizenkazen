import { useMemo } from 'react';
import { useHabits } from '@/hooks/useHabits';
import { getWeekDays, dateToString } from '@/lib/dates';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';
import { cs } from 'date-fns/locale';

interface WeeklySummaryProps {
  weekStart: Date;
}

const DAY_NAMES_CS: Record<string, string> = {
  Monday: 'pondělí',
  Tuesday: 'úterý',
  Wednesday: 'středa',
  Thursday: 'čtvrtek',
  Friday: 'pátek',
  Saturday: 'sobota',
  Sunday: 'neděle',
};

const DAY_ACCUSATIVE_CS: Record<string, string> = {
  Monday: 'pondělí',
  Tuesday: 'úterý',
  Wednesday: 'středu',
  Thursday: 'čtvrtek',
  Friday: 'pátek',
  Saturday: 'sobotu',
  Sunday: 'neděli',
};

export function WeeklySummary({ weekStart }: WeeklySummaryProps) {
  const { activeHabits, isHabitCompleted } = useHabits();
  const weekDays = getWeekDays(weekStart);

  const summary = useMemo(() => {
    let totalCompleted = 0;
    const totalPossible = activeHabits.length * 7;
    const dayCompletions: Record<string, number> = {};

    weekDays.forEach((day) => {
      const dateStr = dateToString(day);
      const dayKey = format(day, 'EEEE'); // English day name
      let dayCount = 0;

      activeHabits.forEach((habit) => {
        if (isHabitCompleted(habit.id, dateStr)) {
          totalCompleted++;
          dayCount++;
        }
      });

      dayCompletions[dayKey] = dayCount;
    });

    // Find most skipped day (lowest completion count)
    let mostSkippedDay: string | null = null;
    let minCompletions = Infinity;
    Object.entries(dayCompletions).forEach(([day, count]) => {
      if (count < minCompletions) {
        minCompletions = count;
        mostSkippedDay = day;
      }
    });

    // Find strongest day
    let strongestDay: string | null = null;
    let maxCompletions = -1;
    Object.entries(dayCompletions).forEach(([day, count]) => {
      if (count > maxCompletions) {
        maxCompletions = count;
        strongestDay = day;
      }
    });

    return {
      totalCompleted,
      totalPossible,
      mostSkippedDay,
      strongestDay,
      allSame: minCompletions === maxCompletions,
    };
  }, [activeHabits, weekDays, isHabitCompleted]);

  if (activeHabits.length === 0) {
    return (
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium">Souhrn týdne</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Žádné návyky k zobrazení.</p>
        </CardContent>
      </Card>
    );
  }

  const skippedNom = summary.mostSkippedDay ? DAY_NAMES_CS[summary.mostSkippedDay] : null;
  const skippedAcc = summary.mostSkippedDay ? DAY_ACCUSATIVE_CS[summary.mostSkippedDay] : null;

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-medium">Souhrn týdne</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Pattern observation */}
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-wider text-muted-foreground/60">Vzorec</p>
          {summary.totalCompleted === 0 ? (
            <p className="text-sm text-foreground/80 leading-relaxed">
              Tento týden zatím bez záznamů.
            </p>
          ) : summary.allSame ? (
            <p className="text-sm text-foreground/80 leading-relaxed">
              Týden byl rovnoměrný, bez výrazného slabšího dne.
            </p>
          ) : (
            <p className="text-sm text-foreground/80 leading-relaxed">
              Tento týden byl nejčastěji vynechán {skippedNom}.
            </p>
          )}
        </div>

        {/* Directional nudge */}
        {summary.totalCompleted > 0 && !summary.allSame && skippedAcc && (
          <div className="space-y-1 pt-2 border-t border-border/30">
            <p className="text-xs uppercase tracking-wider text-muted-foreground/60">Směr</p>
            <p className="text-sm text-foreground/80 leading-relaxed">
              Příští týden se zaměř pouze na {skippedAcc}. Ostatní neměň.
            </p>
          </div>
        )}

        {/* Subtle footer with raw count */}
        <p className="text-[11px] text-muted-foreground/40 pt-1">
          {summary.totalCompleted} z {summary.totalPossible} dokončeno
        </p>
      </CardContent>
    </Card>
  );
}
