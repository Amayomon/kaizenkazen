import { DirectionBar, DirectionCard, DirectionCompact } from '@/components/DirectionBar';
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

  // Desktop: kompas je ráno rozbalený, přes den a večer sbalený do jednoho řádku.
  const [directionOpen, setDirectionOpen] = useState(phase === 'morning');
  useEffect(() => {
    setDirectionOpen(phase === 'morning');
  }, [phase]);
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
        {/* Hangs directly under the header line */}
        <PhaseSwitch value={phase} onChange={setManualPhase} attached />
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

  const startFocus = () => setIsFocusMode(true);
  const focusSection = <PrimaryFocusSection onStartFocus={startFocus} />;

  return (
    <div className="space-y-5 fade-in">
      <WeeklyRolloverPanel />

      {/* Ráno · Den · Večer + směr */}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <PhaseSwitch value={phase} onChange={setManualPhase} size="lg" />
        {directionOpen ? (
          <p className="text-[13px] text-foreground/60">{t('phase.autoHint')}</p>
        ) : (
          <DirectionCompact onExpand={() => setDirectionOpen(true)} />
        )}
      </div>

      {phase === 'morning' ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {directionOpen && (
            <DirectionCard onCollapse={() => setDirectionOpen(false)} className="lg:col-span-2" />
          )}
          <div className={directionOpen ? '' : 'lg:col-span-3'}>
            <DailySTOAQuote />
          </div>
          <div className="lg:col-span-2">{focusSection}</div>
          <PrepareCard />
        </div>
      ) : (
        <>
          {directionOpen && <DirectionCard onCollapse={() => setDirectionOpen(false)} />}
          {phase === 'day' ? focusSection : <EveningReview />}
        </>
      )}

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

      {/* Zápis ze STOA — ráno je nahoře, jinak tiché zakončení stránky */}
      {phase !== 'morning' && (
        <div className="pt-2">
          <DailySTOAQuote />
        </div>
      )}


      {/* Quiet motivational reminder */}
      <p className="text-center text-xs text-muted-foreground/50 font-light pt-4">
        {t('today.minimalist')}
      </p>
    </div>
  );
}
