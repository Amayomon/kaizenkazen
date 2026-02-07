import { Flame, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HabitDayIndicators } from '@/components/HabitDayIndicators';
import { AddItemForm } from '@/components/AddItemForm';
import { EmptyState } from '@/components/EmptyState';
import { EditableItem } from '@/components/EditableItem';
import { useHabits } from '@/hooks/useHabits';
import { getTodayDateString } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { useMemo } from 'react';

export function HabitsSection() {
  const today = getTodayDateString();
  const {
    activeHabits,
    isLoading,
    createHabit,
    updateHabit,
    deleteHabit,
    toggleHabitLog,
    isHabitCompleted,
    canAddHabit,
    maxHabits,
    primaryHabitId,
  } = useHabits();

  // Sort habits: primary first, then others
  const sortedHabits = useMemo(() => {
    if (!primaryHabitId) return activeHabits;
    return [...activeHabits].sort((a, b) => {
      if (a.id === primaryHabitId) return -1;
      if (b.id === primaryHabitId) return 1;
      return 0;
    });
  }, [activeHabits, primaryHabitId]);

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
    <Card className="h-fit border-muted/50 bg-muted/5">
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
        {activeHabits.length === 0 ? (
          <EmptyState 
            icon={Flame} 
            title="No habits yet" 
            description="Add your first habit" 
          />
        ) : (
          sortedHabits.map((habit, index) => (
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
              <div className="flex items-center justify-between gap-3 py-1.5 px-2 pr-8 rounded-md hover:bg-muted/15 transition-colors">
                <span className="text-xs text-muted-foreground/70 truncate min-w-0">
                  {habit.name}
                </span>
                <HabitDayIndicators
                  habitId={habit.id}
                  isCompleted={isHabitCompleted}
                  onToggleToday={() =>
                    toggleHabitLog.mutate({
                      habitId: habit.id,
                      date: today,
                    })
                  }
                />
              </div>
            </EditableItem>
          ))
        )}

        <AddItemForm
          placeholder="Add a habit"
          onAdd={name => createHabit.mutate({ name })}
          disabled={!canAddHabit}
        />
      </CardContent>
    </Card>
  );
}
