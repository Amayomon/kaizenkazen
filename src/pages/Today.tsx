import { DirectionBar } from '@/components/DirectionBar';
import { DailySTOAQuote } from '@/components/DailySTOAQuote';
import { HabitHeatmap } from '@/components/HabitHeatmap';
import { PrimaryFocusSection } from '@/components/PrimaryFocusSection';
import { DailyGoalsSection } from '@/components/DailyGoalsSection';
import { HabitsSection } from '@/components/HabitsSection';
import { WeeklyGoalsSection } from '@/components/WeeklyGoalsSection';
import { WeeklyRolloverPanel } from '@/components/WeeklyRolloverPanel';
import { FocusMode } from '@/components/FocusMode';
import { useHabits } from '@/hooks/useHabits';
import { usePrimaryFocus } from '@/hooks/usePrimaryFocus';
import { getTodayDateString, formatFullDate, getToday } from '@/lib/dates';
import { Skeleton } from '@/components/ui/skeleton';
import { useState } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';

export default function Today() {
  const today = getTodayDateString();
  const [isFocusMode, setIsFocusMode] = useState(false);
  const { focus } = usePrimaryFocus();
  const { t } = useLanguage();
  const {
    activeHabits,
    isLoading: habitsLoading,
    isHabitCompleted,
    getHabitLogs,
  } = useHabits();

  const completedHabitsCount = activeHabits.filter(h => isHabitCompleted(h.id, today)).length;
  const totalHabits = activeHabits.length;
  const progressPercent = totalHabits > 0 ? Math.round(completedHabitsCount / totalHabits * 100) : 0;

  if (habitsLoading) {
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
      {/* Header — date as calm context marker */}
      <header className="hidden md:block md:pt-1 md:pb-0">
        <p className="text-[11px] md:text-[10px] text-muted-foreground/35 pl-0.5 md:pl-1 md:tracking-[0.12em] font-light">{formatFullDate(getToday())}</p>
      </header>

      {/* Weekly Rollover Panel */}
      <WeeklyRolloverPanel />

      {/* Roční kompas | Směr měsíce */}
      <DirectionBar />

      {/* Primary Focus - The most important task */}
      <PrimaryFocusSection onStartFocus={() => setIsFocusMode(true)} />

      {/* Three Column Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <DailyGoalsSection />
        <HabitsSection />
        <WeeklyGoalsSection />
      </div>

      {/* Habit Heatmap */}
      <HabitHeatmap
        activeHabits={activeHabits}
        getHabitLogs={getHabitLogs}
      />

      {/* Zápis ze STOA — quiet reflective closing of the day */}
      <div className="pt-2">
        <DailySTOAQuote />
      </div>







      {/* Quiet motivational reminder */}
      <p className="text-center text-xs text-muted-foreground/50 font-light pt-4">
        {t('today.minimalist')}
      </p>
    </div>
  );
}
