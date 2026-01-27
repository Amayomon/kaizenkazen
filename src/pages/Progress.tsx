import { useState } from 'react';
import { YearHeatmap } from '@/components/YearHeatmap';
import { EmptyState } from '@/components/EmptyState';
import { useHabits } from '@/hooks/useHabits';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from 'lucide-react';

export default function Progress() {
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(null);
  
  const {
    activeHabits,
    isLoading,
    getHabitLogs
  } = useHabits();

  // Auto-select first habit if none selected
  const currentHabitId = selectedHabitId || (activeHabits.length > 0 ? activeHabits[0].id : null);
  const currentHabit = activeHabits.find(h => h.id === currentHabitId);
  const habitLogs = currentHabitId ? getHabitLogs(currentHabitId) : [];

  if (isLoading) {
    return (
      <div className="space-y-6 fade-in">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-[200px]" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (activeHabits.length === 0) {
    return (
      <div className="space-y-6 fade-in">
        <div>
          <h1 className="text-xl font-medium text-foreground">History</h1>
          <p className="text-sm text-muted-foreground mt-1">Observe patterns over time</p>
        </div>
        <EmptyState 
          icon={Calendar} 
          title="No habits yet" 
          description="Create habits on the Today page to see your history here" 
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div>
        <h1 className="text-xl font-medium text-foreground">History</h1>
        <p className="text-sm text-muted-foreground mt-1">Observe patterns over time</p>
      </div>

      {/* Habit Selector */}
      <Select 
        value={currentHabitId || ''} 
        onValueChange={setSelectedHabitId}
      >
        <SelectTrigger className="w-full max-w-[280px] bg-muted/30 border-muted">
          <SelectValue placeholder="Select a habit" />
        </SelectTrigger>
        <SelectContent>
          {activeHabits.map(habit => (
            <SelectItem key={habit.id} value={habit.id}>
              {habit.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Year Heatmap */}
      {currentHabit && (
        <YearHeatmap 
          habitLogs={habitLogs} 
          habitName={currentHabit.name}
        />
      )}
    </div>
  );
}
