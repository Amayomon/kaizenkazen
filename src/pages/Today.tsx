import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import { AnnualCompass } from '@/components/AnnualCompass';
import { MiniHeatmap } from '@/components/MiniHeatmap';
import { PrimaryFocusSection } from '@/components/PrimaryFocusSection';
import { DailyGoalsSection } from '@/components/DailyGoalsSection';
import { HabitsSection } from '@/components/HabitsSection';
import { WeeklyGoalsSection } from '@/components/WeeklyGoalsSection';
import { FocusMode } from '@/components/FocusMode';
import { useHabits } from '@/hooks/useHabits';
import { useDailyGoals } from '@/hooks/useDailyGoals';
import { usePrimaryFocus } from '@/hooks/usePrimaryFocus';
import { getTodayDateString, formatFullDate, getToday } from '@/lib/dates';
import { Skeleton } from '@/components/ui/skeleton';
import { useState, useMemo } from 'react';

export default function Today() {
  const today = getTodayDateString();
  const [isFocusMode, setIsFocusMode] = useState(false);
  const { focus } = usePrimaryFocus();
  const {
    activeHabits,
    habitLogs,
    isLoading: habitsLoading,
    isHabitCompleted,
    getHabitLogs,
  } = useHabits();
  const {
    activeGoals,
    isLoading: goalsLoading,
    isGoalCompleted,
  } = useDailyGoals();
  const isLoading = habitsLoading || goalsLoading;

  // Prepare heatmap data
  const heatmapData = useMemo(() => {
    const logsMap: Record<string, string[]> = {};
    activeHabits.forEach(habit => {
      logsMap[habit.id] = getHabitLogs(habit.id);
    });
    return logsMap;
  }, [activeHabits, habitLogs, getHabitLogs]);
  const activeHabitIds = useMemo(() => activeHabits.map(h => h.id), [activeHabits]);

  const completedHabitsCount = activeHabits.filter(h => isHabitCompleted(h.id, today)).length;
  const completedGoalsCount = activeGoals.filter(g => isGoalCompleted(g.id, today)).length;
  const totalItems = activeHabits.length + activeGoals.length;
  const completedItems = completedHabitsCount + completedGoalsCount;
  const progressPercent = totalItems > 0 ? Math.round(completedItems / totalItems * 100) : 0;

  const handleHeatmapCellClick = (dateStr: string) => {
    // Future: show detail modal for past dates
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  // Focus mode overlay
  if (isFocusMode && focus) {
    return (
      <FocusMode
        taskText={focus.task_text}
        onFinish={() => setIsFocusMode(false)}
      />
    );
  }

  return (
    <div className="space-y-5 fade-in">
      {/* Mobile-First Header */}
      <header className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground/70">{formatFullDate(getToday())}</p>
          
          {totalItems > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground/70">
                {completedItems} / {totalItems}
              </span>
              <div className="w-12 h-0.5 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary/60 transition-all duration-300" 
                  style={{ width: `${progressPercent}%` }} 
                />
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Primary Focus - The most important task */}
      <PrimaryFocusSection onStartFocus={() => setIsFocusMode(true)} />

      {/* Three Column Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <DailyGoalsSection />
        <HabitsSection />
        <WeeklyGoalsSection />
      </div>

      {/* Annual Compass */}
      <AnnualCompass />

      {/* Global Habit Heatmap */}
      <MiniHeatmap
        habitLogs={heatmapData}
        activeHabitIds={activeHabitIds}
        onCellClick={handleHeatmapCellClick}
      />

      {/* Quiet motivational reminder */}
      <p className="text-center text-xs text-muted-foreground/50 font-light pt-4">
        Minulost je mrtvá, jednej nyní.
      </p>
    </div>
  );
}