import { Flame, CheckCircle2, Calendar, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HabitCheckbox } from '@/components/HabitCheckbox';
import { AddItemForm } from '@/components/AddItemForm';
import { EmptyState } from '@/components/EmptyState';
import { EditableItem } from '@/components/EditableItem';
import { MiniHeatmap } from '@/components/MiniHeatmap';
import { DailyIntention } from '@/components/DailyIntention';
import { AnnualCompass } from '@/components/AnnualCompass';
import { DailyGoalsSection } from '@/components/DailyGoalsSection';
import { useHabits } from '@/hooks/useHabits';
import { useDailyGoals } from '@/hooks/useDailyGoals';
import { useWeeklyGoals } from '@/hooks/useWeeklyGoals';
import { getTodayDateString, formatFullDate, getToday } from '@/lib/dates';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useMemo } from 'react';

export default function Today() {
  const today = getTodayDateString();
  const {
    activeHabits,
    habitLogs,
    isLoading: habitsLoading,
    createHabit,
    updateHabit,
    deleteHabit,
    toggleHabitLog,
    isHabitCompleted,
    getHabitLogs,
    canAddHabit,
    maxHabits,
    primaryHabitId,
    setPrimaryHabit
  } = useHabits();
  const {
    activeGoals,
    isLoading: goalsLoading,
    isGoalCompleted,
  } = useDailyGoals();
  const {
    goals: weeklyGoals,
    isLoading: weeklyLoading,
    createGoal: createWeeklyGoal,
    updateGoal: updateWeeklyGoal,
    deleteGoal: deleteWeeklyGoal,
    toggleCompleted,
    canAddGoal: canAddWeeklyGoal,
    maxGoals: maxWeeklyGoals
  } = useWeeklyGoals();
  const isLoading = habitsLoading || goalsLoading || weeklyLoading;

  // Prepare heatmap data
  const heatmapData = useMemo(() => {
    const logsMap: Record<string, string[]> = {};
    activeHabits.forEach(habit => {
      logsMap[habit.id] = getHabitLogs(habit.id);
    });
    return logsMap;
  }, [activeHabits, habitLogs, getHabitLogs]);
  const activeHabitIds = useMemo(() => activeHabits.map(h => h.id), [activeHabits]);

  // Sort habits: primary first, then others
  const sortedHabits = useMemo(() => {
    if (!primaryHabitId) return activeHabits;
    return [...activeHabits].sort((a, b) => {
      if (a.id === primaryHabitId) return -1;
      if (b.id === primaryHabitId) return 1;
      return 0;
    });
  }, [activeHabits, primaryHabitId]);

  const completedHabitsCount = activeHabits.filter(h => isHabitCompleted(h.id, today)).length;
  const completedGoalsCount = activeGoals.filter(g => isGoalCompleted(g.id, today)).length;
  const totalItems = activeHabits.length + activeGoals.length;
  const completedItems = completedHabitsCount + completedGoalsCount;
  const progressPercent = totalItems > 0 ? Math.round(completedItems / totalItems * 100) : 0;

  const handleHeatmapCellClick = (dateStr: string) => {
    // Future: show detail modal for past dates
  };

  const handleSetPrimary = (habitId: string) => {
    if (primaryHabitId === habitId) {
      setPrimaryHabit.mutate(null);
    } else {
      setPrimaryHabit.mutate(habitId);
    }
  };

  // Habit editing handlers
  const handleHabitRename = (id: string, newName: string) => {
    updateHabit.mutate({ id, name: newName });
  };

  const handleHabitDelete = (id: string) => {
    deleteHabit.mutate(id);
  };

  const handleHabitMoveUp = (id: string) => {
    const index = sortedHabits.findIndex(h => h.id === id);
    if (index > 0) {
      const prevHabit = sortedHabits[index - 1];
      const currentHabit = sortedHabits[index];
      updateHabit.mutate({ id: currentHabit.id, position: prevHabit.position });
      updateHabit.mutate({ id: prevHabit.id, position: currentHabit.position });
    }
  };

  const handleHabitMoveDown = (id: string) => {
    const index = sortedHabits.findIndex(h => h.id === id);
    if (index < sortedHabits.length - 1) {
      const nextHabit = sortedHabits[index + 1];
      const currentHabit = sortedHabits[index];
      updateHabit.mutate({ id: currentHabit.id, position: nextHabit.position });
      updateHabit.mutate({ id: nextHabit.id, position: currentHabit.position });
    }
  };

  // Weekly goals editing handlers
  const handleWeeklyRename = (id: string, newName: string) => {
    updateWeeklyGoal.mutate({ id, name: newName });
  };

  const handleWeeklyDelete = (id: string) => {
    deleteWeeklyGoal.mutate(id);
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

      {/* Daily Intention */}
      <div className="pb-2 border-b border-border/30">
        <DailyIntention />
      </div>

      {/* Three Column Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Habits Section */}
        <Card className="h-fit">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Flame size={18} className="text-accent" />
              Habits
              <span className="text-xs font-normal text-muted-foreground">
                ({activeHabits.length}/{maxHabits})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 px-4 pb-4">
            {activeHabits.length === 0 ? (
              <EmptyState icon={Flame} title="No habits yet" description="Add your first habit" />
            ) : (
              sortedHabits.map((habit, index) => {
                const isCompleted = isHabitCompleted(habit.id, today);
                const isPrimary = habit.id === primaryHabitId;
                return (
                  <EditableItem
                    key={habit.id}
                    id={habit.id}
                    name={habit.name}
                    onRename={handleHabitRename}
                    onDelete={handleHabitDelete}
                    onMoveUp={handleHabitMoveUp}
                    onMoveDown={handleHabitMoveDown}
                    canMoveUp={index > 0}
                    canMoveDown={index < sortedHabits.length - 1}
                  >
                    <div
                      className={cn(
                        'flex items-center gap-2 p-2 pr-8 rounded-md border transition-all',
                        isPrimary
                          ? 'bg-primary/5 border-primary/30 ring-1 ring-primary/20'
                          : isCompleted
                          ? 'bg-primary/5 border-primary/20'
                          : 'bg-card border-border hover:border-primary/30'
                      )}
                    >
                      <HabitCheckbox
                        checked={isCompleted}
                        onChange={() =>
                          toggleHabitLog.mutate({
                            habitId: habit.id,
                            date: today,
                          })
                        }
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          {isPrimary && (
                            <Star size={12} className="text-primary fill-primary flex-shrink-0" />
                          )}
                          <span
                            className={cn(
                              'text-sm font-medium truncate',
                              isCompleted && 'line-through text-muted-foreground'
                            )}
                          >
                            {habit.name}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleSetPrimary(habit.id)}
                        className={cn(
                          'p-1 rounded transition-colors',
                          isPrimary
                            ? 'text-primary hover:bg-primary/10'
                            : 'text-muted-foreground/40 hover:text-muted-foreground hover:bg-muted'
                        )}
                        title={isPrimary ? 'Remove as primary' : 'Set as primary habit'}
                      >
                        <Star size={14} className={isPrimary ? 'fill-current' : ''} />
                      </button>
                    </div>
                  </EditableItem>
                );
              })
            )}

            <AddItemForm
              placeholder="Add a habit"
              onAdd={name => createHabit.mutate({ name })}
              disabled={!canAddHabit}
            />
          </CardContent>
        </Card>

        {/* Daily Goals Section */}
        <DailyGoalsSection />

        {/* Weekly Goals Section */}
        <Card className="h-fit">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Calendar size={18} className="text-primary" />
              Weekly Goals
              <span className="text-xs font-normal text-muted-foreground">
                ({weeklyGoals.length}/{maxWeeklyGoals})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 px-4 pb-4">
            {weeklyGoals.length === 0 ? (
              <EmptyState icon={Calendar} title="No weekly goals" description="Set weekly focus items" />
            ) : (
              weeklyGoals.map((goal, index) => (
                <EditableItem
                  key={goal.id}
                  id={goal.id}
                  name={goal.name}
                  onRename={handleWeeklyRename}
                  onDelete={handleWeeklyDelete}
                  canMoveUp={false}
                  canMoveDown={false}
                >
                  <div
                    className={cn(
                      'flex items-center gap-2 p-2 pr-8 rounded-md border transition-all',
                      goal.is_completed
                        ? 'bg-primary/5 border-primary/20'
                        : 'bg-card border-border hover:border-primary/30'
                    )}
                  >
                    <HabitCheckbox
                      checked={goal.is_completed}
                      onChange={() => toggleCompleted.mutate(goal.id)}
                    />
                    <span
                      className={cn(
                        'flex-1 text-sm font-medium truncate',
                        goal.is_completed && 'line-through text-muted-foreground'
                      )}
                    >
                      {goal.name}
                    </span>
                    {goal.is_completed && (
                      <CheckCircle2 size={16} className="text-primary flex-shrink-0" />
                    )}
                  </div>
                </EditableItem>
              ))
            )}

            <AddItemForm
              placeholder="Add a weekly goal"
              onAdd={name => createWeeklyGoal.mutate({ name })}
              disabled={!canAddWeeklyGoal}
            />
          </CardContent>
        </Card>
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