import { useState } from 'react';
import { Target, CheckCircle2, ChevronLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HabitCheckbox } from '@/components/HabitCheckbox';
import { AddItemForm } from '@/components/AddItemForm';
import { EmptyState } from '@/components/EmptyState';
import { useDailyGoals } from '@/hooks/useDailyGoals';
import { getTodayDateString } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { format, subDays } from 'date-fns';
import { cs } from 'date-fns/locale';

export function DailyGoalsSection() {
  const [viewingYesterday, setViewingYesterday] = useState(false);
  
  const today = getTodayDateString();
  const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd');
  
  const targetDate = viewingYesterday ? yesterday : today;
  
  const {
    goals,
    isLoading,
    createGoal,
    toggleLog,
    isGoalCompleted,
    canAddGoal,
    maxGoals
  } = useDailyGoals(targetDate);

  const activeGoals = goals.filter(g => g.is_active);

  // Check if yesterday had any goals
  const {
    goals: yesterdayGoals,
  } = useDailyGoals(yesterday);

  const hasYesterdayGoals = yesterdayGoals.length > 0;

  if (isLoading) {
    return (
      <Card className="h-fit">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="flex items-center gap-2 text-base">
            <Target size={18} className="text-primary" />
            Daily Goals
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <div className="h-20 flex items-center justify-center text-muted-foreground text-sm">
            Loading...
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-fit">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <Target size={18} className="text-primary" />
          Daily Goals
          <span className="text-xs font-normal text-muted-foreground">
            ({activeGoals.length}/{maxGoals})
          </span>
          
          {/* Viewing indicator */}
          {viewingYesterday && (
            <span className="ml-auto text-xs font-normal text-muted-foreground/70 italic">
              Včera
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 px-4 pb-4">
        {/* Back to today button when viewing yesterday */}
        {viewingYesterday && (
          <button
            onClick={() => setViewingYesterday(false)}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors mb-2"
          >
            <ChevronLeft size={14} />
            Zpět na dnes
          </button>
        )}

        {activeGoals.length === 0 ? (
          <EmptyState 
            icon={Target} 
            title={viewingYesterday ? "Žádné cíle včera" : "No daily goals"} 
            description={viewingYesterday ? "Yesterday had no goals" : "Set goals to focus on"} 
          />
        ) : (
          activeGoals.map(goal => {
            const isCompleted = isGoalCompleted(goal.id, targetDate);
            return (
              <div 
                key={goal.id} 
                className={cn(
                  'flex items-center gap-2 p-2 rounded-md border transition-all',
                  isCompleted 
                    ? 'bg-success/5 border-success/20' 
                    : 'bg-card border-border hover:border-success/30'
                )}
              >
                <HabitCheckbox 
                  checked={isCompleted} 
                  onChange={() => toggleLog.mutate({
                    goalId: goal.id,
                    date: targetDate
                  })} 
                />
                <span className={cn(
                  'flex-1 text-sm font-medium truncate',
                  isCompleted && 'line-through text-muted-foreground'
                )}>
                  {goal.name}
                </span>
                {isCompleted && (
                  <CheckCircle2 size={16} className="text-success flex-shrink-0" />
                )}
              </div>
            );
          })
        )}

        {/* Only show add form for today */}
        {!viewingYesterday && (
          <AddItemForm 
            placeholder="Add a daily goal" 
            onAdd={name => createGoal.mutate({ name })} 
            disabled={!canAddGoal} 
          />
        )}

        {/* Subtle link to view yesterday - only show when viewing today and yesterday has goals */}
        {!viewingYesterday && hasYesterdayGoals && (
          <button
            onClick={() => setViewingYesterday(true)}
            className="w-full text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors pt-2 text-center"
          >
            Zobrazit včerejší cíle
          </button>
        )}
      </CardContent>
    </Card>
  );
}
