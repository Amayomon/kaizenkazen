import { useState, useCallback, useEffect } from 'react';
import { Flame, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HabitDayIndicators } from '@/components/HabitDayIndicators';
import { EmptyState } from '@/components/EmptyState';
import { useHabits } from '@/hooks/useHabits';
import { useLongPress } from '@/hooks/useLongPress';
import { getTodayDateString } from '@/lib/dates';
import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';

function HabitRow({
  habit,
  isCompleted,
  onToggle,
  isPrimary,
}: {
  habit: { id: string; name: string };
  isCompleted: (habitId: string, date: string) => boolean;
  onToggle: () => void;
  isPrimary: boolean;
}) {
  const today = getTodayDateString();
  const completed = isCompleted(habit.id, today);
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
        'flex items-center justify-between gap-3 py-2 px-2 rounded-md transition-all select-none cursor-pointer habit-confirm',
        'hover:bg-muted/15',
        completed && 'opacity-60'
      )}
      style={{ touchAction: 'manipulation', WebkitUserSelect: 'none', userSelect: 'none' }}
    >
      <span className={cn(
        'text-xs truncate min-w-0 transition-colors',
        completed ? 'text-muted-foreground/50' : 'text-muted-foreground/70'
      )}>
        {habit.name}
      </span>
      <HabitDayIndicators
        habitId={habit.id}
        isCompleted={isCompleted}
        todayFillProgress={completed ? 0 : fillProgress}
      />
    </div>
  );
}

export function HabitsSection() {
  const today = getTodayDateString();
  const [showTooltip, setShowTooltip] = useState(false);
  const {
    activeHabits,
    isLoading,
    toggleHabitLog,
    isHabitCompleted,
    maxHabits,
    primaryHabitId,
  } = useHabits();

  // Onboarding tooltip: show for first 5 days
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
            Habits
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <div className="h-20 flex items-center justify-center text-muted-foreground/50 text-sm">
            Loading...
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-fit border-muted/50 bg-muted/5 depth-2">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="flex items-center gap-2 text-base text-muted-foreground">
          <RefreshCw size={16} className="text-muted-foreground/60" />
          Habits
          <span className="text-xs font-normal text-muted-foreground/50">
            ({activeHabits.length}/{maxHabits})
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-0.5 px-4 pb-4">
        {showTooltip && activeHabits.length > 0 && (
          <div className="text-xs text-muted-foreground/60 bg-muted/10 rounded-md px-3 py-2 mb-2 flex items-center justify-between">
            <span>💡 Podrž pro potvrzení dnešního návyku</span>
            <button onClick={() => { setShowTooltip(false); localStorage.setItem('kaizen_habit_tooltip_seen', 'true'); }} className="text-muted-foreground/40 hover:text-muted-foreground ml-2 text-xs">✕</button>
          </div>
        )}
        {activeHabits.length === 0 ? (
          <EmptyState
            icon={Flame}
            title="No habits yet"
            description="Add habits in Settings"
          />
        ) : (
          sortedHabits.map((habit) => (
            <HabitRow
              key={habit.id}
              habit={habit}
              isCompleted={isHabitCompleted}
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
