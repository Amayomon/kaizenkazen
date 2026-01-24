import { useState } from 'react';
import { TrendingUp, Flame, Target } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ProgressRing } from '@/components/ProgressRing';
import { EmptyState } from '@/components/EmptyState';
import { HabitHeatmap } from '@/components/HabitHeatmap';
import { useHabits } from '@/hooks/useHabits';
import { useDailyGoals } from '@/hooks/useDailyGoals';
import { 
  getLast30Days, 
  dateToString, 
  calculateStreak, 
  calculateCompletionRate,
  formatDateShort 
} from '@/lib/dates';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function Progress() {
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(null);
  const last30Days = getLast30Days();
  
  const {
    activeHabits,
    habitLogs,
    isLoading: habitsLoading,
    getHabitLogs,
  } = useHabits();

  const {
    activeGoals,
    logs: goalLogs,
    isLoading: goalsLoading,
  } = useDailyGoals();

  const isLoading = habitsLoading || goalsLoading;

  // Prepare heatmap data
  const habitLogsMap: Record<string, string[]> = {};
  const habitNamesMap: Record<string, string> = {};
  activeHabits.forEach(habit => {
    habitLogsMap[habit.id] = getHabitLogs(habit.id);
    habitNamesMap[habit.id] = `${habit.emoji || ''} ${habit.name}`.trim();
  });

  // Calculate overall stats
  const habitStats = activeHabits.map(habit => {
    const logs = getHabitLogs(habit.id);
    const last30Logs = logs.filter(date => 
      last30Days.some(d => dateToString(d) === date)
    );
    const streak = calculateStreak(logs);
    const completionRate = calculateCompletionRate(last30Logs.length, 30);
    
    return {
      ...habit,
      streak,
      completionRate,
      completedDays: last30Logs.length,
    };
  });

  // Overall completion rate for habits
  const totalPossibleHabitCompletions = activeHabits.length * 30;
  const totalHabitCompletions = habitStats.reduce((sum, h) => sum + h.completedDays, 0);
  const overallHabitRate = totalPossibleHabitCompletions > 0 
    ? calculateCompletionRate(totalHabitCompletions, totalPossibleHabitCompletions)
    : 0;

  // Goal completion rate
  const goalCompletions = goalLogs.filter(log => 
    last30Days.some(d => dateToString(d) === log.completed_date)
  ).length;
  const totalPossibleGoalCompletions = activeGoals.length * 30;
  const overallGoalRate = totalPossibleGoalCompletions > 0
    ? calculateCompletionRate(goalCompletions, totalPossibleGoalCompletions)
    : 0;

  // Best streak
  const bestStreak = Math.max(...habitStats.map(h => h.streak), 0);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  const hasData = activeHabits.length > 0 || activeGoals.length > 0;

  if (!hasData) {
    return (
      <div className="space-y-6 fade-in">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Progress</h1>
          <p className="text-muted-foreground">Last 30 days</p>
        </div>
        <EmptyState
          icon={TrendingUp}
          title="No data yet"
          description="Start tracking habits and goals to see your progress here"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Progress</h1>
        <p className="text-muted-foreground">Track your habit journey</p>
      </div>

      {/* Year Overview Heatmap */}
      {activeHabits.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Year Overview</CardTitle>
              <Select
                value={selectedHabitId || 'all'}
                onValueChange={(value) => setSelectedHabitId(value === 'all' ? null : value)}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="All Habits" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Habits</SelectItem>
                  {activeHabits.map(habit => (
                    <SelectItem key={habit.id} value={habit.id}>
                      {habit.emoji} {habit.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <HabitHeatmap
              habitLogs={habitLogsMap}
              habitNames={habitNamesMap}
              selectedHabitId={selectedHabitId}
            />
          </CardContent>
        </Card>
      )}

      {/* Overview Cards */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="card-hover">
          <CardContent className="p-4 flex flex-col items-center justify-center">
            <ProgressRing percentage={overallHabitRate} size={72} />
            <p className="mt-2 text-sm font-medium text-foreground">Habits</p>
            <p className="text-xs text-muted-foreground">30-day rate</p>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-4 flex flex-col items-center justify-center">
            <ProgressRing percentage={overallGoalRate} size={72} />
            <p className="mt-2 text-sm font-medium text-foreground">Daily Goals</p>
            <p className="text-xs text-muted-foreground">30-day rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Best Streak */}
      {bestStreak > 0 && (
        <Card className="bg-gradient-accent text-accent-foreground">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="text-4xl">🔥</div>
            <div>
              <p className="text-2xl font-bold">{bestStreak} day streak</p>
              <p className="text-sm opacity-90">Your best current streak</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Habit Details */}
      {habitStats.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Flame size={20} className="text-accent" />
              Habit Stats
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {habitStats.map((habit) => (
              <div key={habit.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span>{habit.emoji}</span>
                    <span className="font-medium">{habit.name}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    {habit.streak > 0 && (
                      <span className="streak-badge">
                        🔥 {habit.streak}
                      </span>
                    )}
                    <span className="text-muted-foreground">
                      {habit.completionRate}%
                    </span>
                  </div>
                </div>
                
                {/* Mini calendar heatmap */}
                <div className="flex gap-0.5 flex-wrap">
                  {last30Days.map((day) => {
                    const dateStr = dateToString(day);
                    const isCompleted = getHabitLogs(habit.id).includes(dateStr);
                    
                    return (
                      <div
                        key={dateStr}
                        className={cn(
                          'w-3 h-3 rounded-sm transition-colors',
                          isCompleted 
                            ? 'bg-primary' 
                            : 'bg-muted'
                        )}
                        title={`${formatDateShort(day)}: ${isCompleted ? 'Completed' : 'Missed'}`}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Daily Goals Stats */}
      {activeGoals.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Target size={20} className="text-primary" />
              Daily Goals Stats
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activeGoals.map((goal) => {
                const goalLogDates = goalLogs
                  .filter(log => log.daily_goal_id === goal.id)
                  .map(log => log.completed_date);
                const last30Completions = goalLogDates.filter(date =>
                  last30Days.some(d => dateToString(d) === date)
                ).length;
                const rate = calculateCompletionRate(last30Completions, 30);

                return (
                  <div key={goal.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{goal.name}</span>
                      <span className="text-sm text-muted-foreground">{rate}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary transition-all duration-500"
                        style={{ width: `${rate}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
