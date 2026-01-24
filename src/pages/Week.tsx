import { useState } from 'react';
import { ChevronLeft, ChevronRight, Trophy, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { HabitCheckbox } from '@/components/HabitCheckbox';
import { AddItemForm } from '@/components/AddItemForm';
import { EmptyState } from '@/components/EmptyState';
import { useHabits } from '@/hooks/useHabits';
import { useWeeklyGoals } from '@/hooks/useWeeklyGoals';
import { 
  getWeekDays, 
  formatDayName, 
  formatDayNumber, 
  formatWeekRange, 
  dateToString,
  isTodayDate,
  getWeekStart,
  getWeekStartString
} from '@/lib/dates';
import { addWeeks, subWeeks } from 'date-fns';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

export default function Week() {
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const weekDays = getWeekDays(currentWeek);
  const weekStart = getWeekStartString(currentWeek);

  const {
    activeHabits,
    isLoading: habitsLoading,
    toggleHabitLog,
    isHabitCompleted,
  } = useHabits();

  const {
    goals: weeklyGoals,
    isLoading: goalsLoading,
    createGoal,
    toggleCompleted,
    canAddGoal,
    maxGoals,
  } = useWeeklyGoals(weekStart);

  const goToPreviousWeek = () => setCurrentWeek(subWeeks(currentWeek, 1));
  const goToNextWeek = () => setCurrentWeek(addWeeks(currentWeek, 1));
  const goToCurrentWeek = () => setCurrentWeek(new Date());

  const isCurrentWeek = getWeekStartString(new Date()) === weekStart;

  if (habitsLoading || goalsLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Header with week navigation */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Week View</h1>
          <p className="text-muted-foreground">{formatWeekRange(currentWeek)}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={goToPreviousWeek}>
            <ChevronLeft size={18} />
          </Button>
          {!isCurrentWeek && (
            <Button variant="outline" size="sm" onClick={goToCurrentWeek}>
              Today
            </Button>
          )}
          <Button variant="outline" size="icon" onClick={goToNextWeek}>
            <ChevronRight size={18} />
          </Button>
        </div>
      </div>

      {/* Habits Weekly Grid */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Habits</CardTitle>
        </CardHeader>
        <CardContent>
          {activeHabits.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="No habits to track"
              description="Add habits on the Today page to see them here"
              className="py-8"
            />
          ) : (
            <div className="overflow-x-auto -mx-4 px-4">
              <table className="w-full min-w-[500px]">
                <thead>
                  <tr>
                    <th className="text-left py-2 pr-4 font-medium text-muted-foreground text-sm">
                      Habit
                    </th>
                    {weekDays.map((day) => (
                      <th 
                        key={day.toISOString()} 
                        className={cn(
                          'text-center py-2 px-2 font-medium text-sm',
                          isTodayDate(day) ? 'text-primary' : 'text-muted-foreground'
                        )}
                      >
                        <div className="flex flex-col items-center gap-0.5">
                          <span className="text-xs">{formatDayName(day)}</span>
                          <span className={cn(
                            'w-7 h-7 flex items-center justify-center rounded-full text-sm',
                            isTodayDate(day) && 'bg-primary text-primary-foreground'
                          )}>
                            {formatDayNumber(day)}
                          </span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {activeHabits.map((habit) => (
                    <tr key={habit.id} className="border-t border-border">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <span>{habit.emoji}</span>
                          <span className="font-medium truncate max-w-[120px]">
                            {habit.name}
                          </span>
                        </div>
                      </td>
                      {weekDays.map((day) => {
                        const dateStr = dateToString(day);
                        const isCompleted = isHabitCompleted(habit.id, dateStr);
                        
                        return (
                          <td key={day.toISOString()} className="text-center py-3 px-2">
                            <div className="flex justify-center">
                              <HabitCheckbox
                                size="sm"
                                checked={isCompleted}
                                onChange={() => toggleHabitLog.mutate({ 
                                  habitId: habit.id, 
                                  date: dateStr 
                                })}
                              />
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Weekly Goals */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Trophy size={20} className="text-warning" />
            Weekly Goals
            <span className="text-sm font-normal text-muted-foreground">
              ({weeklyGoals.length}/{maxGoals})
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {weeklyGoals.length === 0 ? (
            <EmptyState
              icon={Trophy}
              title="No weekly goals"
              description="Set up to 2 goals for this week"
              className="py-6"
            />
          ) : (
            weeklyGoals.map((goal) => (
              <div
                key={goal.id}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer',
                  goal.is_completed 
                    ? 'bg-warning/5 border-warning/20' 
                    : 'bg-card border-border hover:border-warning/30'
                )}
                onClick={() => toggleCompleted.mutate(goal.id)}
              >
                <HabitCheckbox
                  checked={goal.is_completed}
                  onChange={() => {}}
                />
                <span className={cn(
                  'flex-1 font-medium truncate',
                  goal.is_completed && 'line-through text-muted-foreground'
                )}>
                  {goal.name}
                </span>
                {goal.is_completed && (
                  <Trophy size={18} className="text-warning" />
                )}
              </div>
            ))
          )}

          <AddItemForm
            placeholder="Add a weekly goal"
            onAdd={(name) => createGoal.mutate({ name })}
            disabled={!canAddGoal}
          />
        </CardContent>
      </Card>
    </div>
  );
}
