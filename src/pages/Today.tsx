import { Flame, Target, CheckCircle2, Calendar, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HabitCheckbox } from '@/components/HabitCheckbox';
import { AddItemForm } from '@/components/AddItemForm';
import { EmptyState } from '@/components/EmptyState';
import { MiniHeatmap } from '@/components/MiniHeatmap';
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
    createGoal,
    toggleLog,
    isGoalCompleted,
    canAddGoal,
    maxGoals
  } = useDailyGoals();

  const {
    goals: weeklyGoals,
    isLoading: weeklyLoading,
    createGoal: createWeeklyGoal,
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

  const activeHabitIds = useMemo(() => 
    activeHabits.map(h => h.id), 
    [activeHabits]
  );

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
    if (dateStr === today) {
      // For today, could scroll to habits or show a modal
      // For now, just a visual indicator is fine
    }
    // For past dates, we could show a detail modal in the future
  };

  const handleSetPrimary = (habitId: string) => {
    // Toggle: if already primary, remove it; otherwise set as primary
    if (primaryHabitId === habitId) {
      setPrimaryHabit.mutate(null);
    } else {
      setPrimaryHabit.mutate(habitId);
    }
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
    <div className="space-y-6 fade-in">
      {/* Compact Header Row */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Today</h1>
          <p className="text-sm text-muted-foreground">{formatFullDate(getToday())}</p>
        </div>
        
        {totalItems > 0 && (
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">
              {completedItems} / {totalItems}
            </span>
            <div className="w-16 h-1 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Two Column Layout for Habits & Daily Goals */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Habits Section */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Flame size={20} className="text-accent" />
              Habits
              <span className="text-sm font-normal text-muted-foreground">
                ({activeHabits.length}/{maxHabits})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {activeHabits.length === 0 ? (
              <EmptyState 
                icon={Flame} 
                title="No habits yet" 
                description="Add your first habit to start tracking" 
              />
            ) : (
              sortedHabits.map(habit => {
                const isCompleted = isHabitCompleted(habit.id, today);
                const isPrimary = habit.id === primaryHabitId;
                return (
                  <div 
                    key={habit.id} 
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-lg border transition-all',
                      isPrimary
                        ? 'bg-primary/5 border-primary/30 ring-1 ring-primary/20'
                        : isCompleted 
                          ? 'bg-primary/5 border-primary/20' 
                          : 'bg-card border-border hover:border-primary/30'
                    )}
                  >
                    <HabitCheckbox 
                      checked={isCompleted} 
                      onChange={() => toggleHabitLog.mutate({
                        habitId: habit.id,
                        date: today
                      })} 
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        {isPrimary && (
                          <Star size={14} className="text-primary fill-primary flex-shrink-0" />
                        )}
                        <span className={cn(
                          'font-medium truncate',
                          isCompleted && 'line-through text-muted-foreground'
                        )}>
                          {habit.name}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleSetPrimary(habit.id)}
                      className={cn(
                        'p-1.5 rounded-md transition-colors',
                        isPrimary 
                          ? 'text-primary hover:bg-primary/10' 
                          : 'text-muted-foreground/40 hover:text-muted-foreground hover:bg-muted'
                      )}
                      title={isPrimary ? 'Remove as primary' : 'Set as primary habit'}
                    >
                      <Star size={16} className={isPrimary ? 'fill-current' : ''} />
                    </button>
                  </div>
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
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Target size={20} className="text-primary" />
              Daily Goals
              <span className="text-sm font-normal text-muted-foreground">
                ({activeGoals.length}/{maxGoals})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {activeGoals.length === 0 ? (
              <EmptyState 
                icon={Target} 
                title="No daily goals" 
                description="Set up to 3 daily goals to focus on" 
              />
            ) : (
              activeGoals.map(goal => {
                const isCompleted = isGoalCompleted(goal.id, today);
                return (
                  <div 
                    key={goal.id} 
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-lg border transition-all',
                      isCompleted 
                        ? 'bg-success/5 border-success/20' 
                        : 'bg-card border-border hover:border-success/30'
                    )}
                  >
                    <HabitCheckbox 
                      checked={isCompleted} 
                      onChange={() => toggleLog.mutate({
                        goalId: goal.id,
                        date: today
                      })} 
                    />
                    <span className={cn(
                      'flex-1 font-medium truncate',
                      isCompleted && 'line-through text-muted-foreground'
                    )}>
                      {goal.name}
                    </span>
                    {isCompleted && <CheckCircle2 size={18} className="text-success" />}
                  </div>
                );
              })
            )}

            <AddItemForm 
              placeholder="Add a daily goal" 
              onAdd={name => createGoal.mutate({ name })} 
              disabled={!canAddGoal} 
            />
          </CardContent>
        </Card>
      </div>

      {/* Weekly Goals Section */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calendar size={20} className="text-primary" />
            Weekly Goals
            <span className="text-sm font-normal text-muted-foreground">
              ({weeklyGoals.length}/{maxWeeklyGoals})
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {weeklyGoals.length === 0 ? (
            <EmptyState 
              icon={Calendar} 
              title="No weekly goals" 
              description="Set up to 2 weekly goals to focus on" 
            />
          ) : (
            weeklyGoals.map(goal => (
              <div 
                key={goal.id} 
                className={cn(
                  'flex items-center gap-3 p-3 rounded-lg border transition-all',
                  goal.is_completed 
                    ? 'bg-primary/5 border-primary/20' 
                    : 'bg-card border-border hover:border-primary/30'
                )}
              >
                <HabitCheckbox 
                  checked={goal.is_completed} 
                  onChange={() => toggleCompleted.mutate(goal.id)} 
                />
                <span className={cn(
                  'flex-1 font-medium truncate',
                  goal.is_completed && 'line-through text-muted-foreground'
                )}>
                  {goal.name}
                </span>
                {goal.is_completed && <CheckCircle2 size={18} className="text-primary" />}
              </div>
            ))
          )}

          <AddItemForm 
            placeholder="Add a weekly goal" 
            onAdd={name => createWeeklyGoal.mutate({ name })} 
            disabled={!canAddWeeklyGoal} 
          />
        </CardContent>
      </Card>

      {/* Global Habit Heatmap - Historical context at bottom */}
      <MiniHeatmap 
        habitLogs={heatmapData}
        activeHabitIds={activeHabitIds}
        onCellClick={handleHeatmapCellClick}
      />
    </div>
  );
}
