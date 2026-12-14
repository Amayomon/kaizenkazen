import { useState, useCallback, useEffect } from 'react';
import { Flame, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/EmptyState';
import { useHabits } from '@/hooks/useHabits';
import { useLongPress } from '@/hooks/useLongPress';
import { getTodayDateString } from '@/lib/dates';
import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';

function HabitRow({
  habit,
  isCompleted,
  onToggle,
  isPrimary,
}: {
  habit: { id: string; name: string };
  isCompleted: boolean;
  onToggle: () => void;
  isPrimary: boolean;
}) {
  const [fillProgress, setFillProgress] = useState(0);

  const longPressHandlers = useLongPress({
    onLongPress: onToggle,
    duration: 700,
    onProgress: useCallback((p: number) => setFillProgress(p), []),
  });

  return (
    <div
      {...longPressHandlers}
      className={cn(
        'flex items-center justify-between gap-3 py-1.5 md:py-2 px-2 rounded-md transition-all select-none cursor-pointer habit-confirm',
        'hover:bg-muted/15',
        isCompleted && 'opacity-60'
      )}
      style={{ touchAction: 'manipulation', WebkitUserSelect: 'none', userSelect: 'none', WebkitTouchCallout: 'none' }}
    >
      <span className={cn(
        'text-xs truncate min-w-0 transition-colors flex-1',
        isCompleted ? 'text-muted-foreground/50 font-normal' : 'text-foreground font-semibold'
      )}>
        {habit.name}
      </span>
      {/* Single today-only indicator (enlarged ~1/3) */}
      <div className="relative flex items-center justify-center flex-shrink-0 w-8 h-8">
        <span
          className={cn(
            'absolute w-8 h-8 rounded-full',
            isCompleted ? 'bg-primary/10' : 'bg-muted-foreground/5'
          )}
        />
        <span
          className={cn(
            'relative w-[1.35rem] h-[1.35rem] rounded-full transition-colors duration-200 overflow-hidden',
            isCompleted ? 'bg-primary/70' : 'bg-muted-foreground/15'
          )}
        >
          {!isCompleted && fillProgress > 0 && (
            <span
              className="absolute inset-0 bg-primary/50 rounded-full origin-bottom transition-none"
              style={{ transform: `scaleY(${fillProgress})` }}
            />
          )}
        </span>
      </div>
    </div>
  );
}

export function HabitsSection() {
  const today = getTodayDateString();
  const [showTooltip, setShowTooltip] = useState(false);
  const { t } = useLanguage();
  const {
    activeHabits,
    isLoading,
    toggleHabitLog,
    isHabitCompleted,
    maxHabits,
    primaryHabitId,
  } = useHabits();

  useEffect(() => {
    const key = 'kaizen_habit_tooltip_seen';
    const seen = localStorage.getItem(key);
    if (!seen) {
      setShowTooltip(true);
      const count = parseInt(localStorage.getItem(key + '_count') || '0');
      if (count >= 4) {
        localStorage.setItem(key, 'true');
      } else {
        localStorage.setItem(key + '_count', String(count + 1));
      }
    }
  }, []);

  const sortedHabits = useMemo(() => {
    if (!primaryHabitId) return activeHabits;
    return [...activeHabits].sort((a, b) => {
      if (a.id === primaryHabitId) return -1;
      if (b.id === primaryHabitId) return 1;
      return 0;
    });
  }, [activeHabits, primaryHabitId]);

  if (isLoading) {
    return (
      <Card className="h-fit border-muted/50 bg-muted/5">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="flex items-center gap-2 text-base text-muted-foreground">
            <RefreshCw size={16} className="text-muted-foreground/60" />
            {t('habits.title')}
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <div className="h-20 flex items-center justify-center text-muted-foreground/50 text-sm">
            {t('common.loading')}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-fit border-muted/50 bg-muted/5 depth-2">
      <CardHeader className="pb-1 pt-3 px-4 md:pb-2 md:pt-4">
        <CardTitle className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground/80 md:text-base md:font-semibold md:normal-case md:tracking-tight md:text-muted-foreground">
          <RefreshCw size={14} className="text-muted-foreground/60 md:w-4 md:h-4" />
          {t('habits.title')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-0.5 px-4 pb-3 md:pb-4">
        {showTooltip && activeHabits.length > 0 && (
          <div className="text-xs text-muted-foreground/60 bg-muted/10 rounded-md px-3 py-2 mb-2 flex items-center justify-between">
            <span>{t('habits.tooltip')}</span>
            <button onClick={() => { setShowTooltip(false); localStorage.setItem('kaizen_habit_tooltip_seen', 'true'); }} className="text-muted-foreground/40 hover:text-muted-foreground ml-2 text-xs">✕</button>
          </div>
        )}
        {activeHabits.length === 0 ? (
          <EmptyState
            icon={Flame}
            title={t('habits.empty')}
            description={t('habits.emptyDesc')}
          />
        ) : (
          sortedHabits.map((habit) => (
            <HabitRow
              key={habit.id}
              habit={habit}
              isCompleted={isHabitCompleted(habit.id, today)}
              onToggle={() =>
                toggleHabitLog.mutate({
                  habitId: habit.id,
                  date: today,
                })
              }
              isPrimary={habit.id === primaryHabitId}
            />
          ))
        )}
      </CardContent>
    </Card>
  );
}
