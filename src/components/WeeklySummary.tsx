import { useMemo } from 'react';
import { useHabits } from '@/hooks/useHabits';
import { getWeekDays, dateToString, formatDayName } from '@/lib/dates';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface WeeklySummaryProps {
  weekStart: Date;
}

export function WeeklySummary({ weekStart }: WeeklySummaryProps) {
  const { activeHabits, isHabitCompleted, primaryHabitId } = useHabits();
  const weekDays = getWeekDays(weekStart);

  const summary = useMemo(() => {
    let totalCompleted = 0;
    let totalPossible = activeHabits.length * 7;
    const dayCompletions: Record<string, number> = {};
    let primaryHabitCompleted = 0;

    // Calculate completions for each day
    weekDays.forEach(day => {
      const dateStr = dateToString(day);
      const dayName = formatDayName(day);
      let dayCount = 0;

      activeHabits.forEach(habit => {
        if (isHabitCompleted(habit.id, dateStr)) {
          totalCompleted++;
          dayCount++;
          
          // Track primary habit
          if (habit.id === primaryHabitId) {
            primaryHabitCompleted++;
          }
        }
      });

      dayCompletions[dayName] = dayCount;
    });

    // Find most skipped day
    let mostSkippedDay = '';
    let minCompletions = Infinity;
    
    Object.entries(dayCompletions).forEach(([day, count]) => {
      if (count < minCompletions) {
        minCompletions = count;
        mostSkippedDay = day;
      }
    });

    // Calculate consistency
    const consistency = totalPossible > 0 
      ? Math.round((totalCompleted / totalPossible) * 100) 
      : 0;

    // Get primary habit name
    const primaryHabit = activeHabits.find(h => h.id === primaryHabitId);

    return {
      habitsCompleted: totalCompleted,
      totalPossible,
      consistency,
      mostSkippedDay: mostSkippedDay || 'N/A',
      primaryHabitName: primaryHabit?.name || null,
      primaryHabitCompleted,
    };
  }, [activeHabits, weekDays, isHabitCompleted, primaryHabitId]);

  if (activeHabits.length === 0) {
    return (
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium">Souhrn týdne</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Žádné návyky k zobrazení.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-medium">Souhrn týdne</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Splněné návyky</p>
            <p className="text-lg font-medium text-foreground">
              {summary.habitsCompleted} / {summary.totalPossible}
            </p>
          </div>
          
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Konzistence</p>
            <p className="text-lg font-medium text-foreground">
              {summary.consistency}%
            </p>
          </div>
          
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Nejvíce vynechaný den</p>
            <p className="text-lg font-medium text-foreground">
              {summary.mostSkippedDay}
            </p>
          </div>
          
          {summary.primaryHabitName && (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Primární návyk</p>
              <p className="text-lg font-medium text-foreground">
                {summary.primaryHabitCompleted} / 7
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {summary.primaryHabitName}
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
