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
import { getTodayDateString } from '@/lib/dates';
import { Skeleton } from '@/components/ui/skeleton';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useHeaderSlot } from '@/hooks/useHeaderSlot';
import { useIsMobile } from '@/hooks/use-mobile';
import { PhaseSwitch } from '@/components/PhaseSwitch';
import { PrepareCard } from '@/components/PrepareCard';
import { EveningReview } from '@/components/EveningReview';
import { getAutoPhase, type DayPhase } from '@/lib/dayPhase';
import { useLanguage } from '@/i18n/LanguageContext';

export default function Today() {
  const today = getTodayDateString();
  const [isFocusMode, setIsFocusMode] = useState(false);
  const { focus } = usePrimaryFocus();
  const { t } = useLanguage();
  const isMobile = useIsMobile();
  const headerSlot = useHeaderSlot();
  const [autoPhase, setAutoPhase] = useState<DayPhase>(() => getAutoPhase());
  const [manualPhase, setManualPhase] = useState<DayPhase | null>(null);

  useEffect(() => {
    const id = setInterval(() => {
      const next = getAutoPhase();
      setAutoPhase((prev) => {
        if (prev !== next) setManualPhase(null);
        return next;
      });
    }, 60_000);
    return () => clearInterval(id);
  }, []);

  const phase = manualPhase ?? autoPhase;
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

  if (isMobile) {
    const heatmap = <HabitHeatmap activeHabits={activeHabits} getHabitLogs={getHabitLogs} />;
    const quote = <DailySTOAQuote />;
    return (
      <div className="space-y-3 fade-in">
        {headerSlot
          ? createPortal(
              <div className="pb-2">
                <PhaseSwitch value={phase} onChange={setManualPhase} />
              </div>,
              headerSlot,
            )
          : <PhaseSwitch value={phase} onChange={setManualPhase} />}
        <WeeklyRolloverPanel />

        {phase === 'morning' && (
          <>
            {quote}
            <DirectionBar />
            <PrimaryFocusSection onStartFocus={() => setIsFocusMode(true)} />
            <PrepareCard />
            <HabitsSection />
          </>
        )}

        {phase === 'day' && (
          <>
            <DirectionBar />
            <PrimaryFocusSection onStartFocus={() => setIsFocusMode(true)} />
            <HabitsSection />
          </>
        )}

        {phase === 'evening' && (
          <>
            <EveningReview />
            <HabitsSection />
            <PrimaryFocusSection onStartFocus={() => setIsFocusMode(true)} />
          </>
        )}

        <DailyGoalsSection />
        <WeeklyGoalsSection />
        {heatmap}
        {phase !== 'morning' && <div className="pt-2">{quote}</div>}
      </div>
    );
  }

  return (
    <div className="space-y-5 fade-in">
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
