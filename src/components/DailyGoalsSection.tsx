import { useState } from 'react';
import { Target, CheckCircle2, ChevronLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HabitCheckbox } from '@/components/HabitCheckbox';
import { AddItemForm } from '@/components/AddItemForm';
import { EmptyState } from '@/components/EmptyState';
import { EditableItem } from '@/components/EditableItem';
import { useDailyGoals } from '@/hooks/useDailyGoals';
import { getTodayDateString } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { format, subDays } from 'date-fns';

export function DailyGoalsSection() {
  const [viewingYesterday, setViewingYesterday] = useState(false);
  
  const today = getTodayDateString();
  const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd');
  
  const targetDate = viewingYesterday ? yesterday : today;
  
  const {
    goals,
    isLoading,
    createGoal,
    updateGoal,
    deleteGoal,
    toggleLog,
    isGoalCompleted,
    canAddGoal,
    maxGoals
  } = useDailyGoals(targetDate);

  const activeGoals = goals.filter(g => g.is_active);

  // Check if yesterday had any goals
  const { goals: yesterdayGoals } = useDailyGoals(yesterday);
  const hasYesterdayGoals = yesterdayGoals.length > 0;

  const handleRename = (id: string, newName: string) => {
    updateGoal.mutate({ id, name: newName });
  };

  const handleDelete = (id: string) => {
    deleteGoal.mutate(id);
  };

  const handleMoveUp = (id: string) => {
    const index = activeGoals.findIndex(g => g.id === id);
    if (index > 0) {
      const prevGoal = activeGoals[index - 1];
      const currentGoal = activeGoals[index];
      updateGoal.mutate({ id: currentGoal.id, position: prevGoal.position });
      updateGoal.mutate({ id: prevGoal.id, position: currentGoal.position });
    }
  };

  const handleMoveDown = (id: string) => {
    const index = activeGoals.findIndex(g => g.id === id);
    if (index < activeGoals.length - 1) {
      const nextGoal = activeGoals[index + 1];
      const currentGoal = activeGoals[index];
      updateGoal.mutate({ id: currentGoal.id, position: nextGoal.position });
      updateGoal.mutate({ id: nextGoal.id, position: currentGoal.position });
    }
  };

  if (isLoading) {
    return (
      <Card className="h-fit border-foreground/10 bg-card">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="flex items-center gap-2 text-base">
            <Target size={18} className="text-foreground" />
            Denní úkoly
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <div className="h-20 flex items-center justify-center text-muted-foreground text-sm">
            Načítání...
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-fit border-foreground/10 bg-card depth-2">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="flex items-center gap-2 text-base w-full">
          <Target size={18} className="text-foreground" />
          Denní úkoly
          {viewingYesterday && (
            <span className="ml-auto text-xs font-normal text-muted-foreground/70 italic">
              Včera
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 px-4 pb-4">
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
            title={viewingYesterday ? "Žádné úkoly včera" : "Zatím žádné denní úkoly"} 
            description={viewingYesterday ? "Včera nebyly žádné úkoly" : "Přidej úkoly pro dnešní den"}
          />
        ) : (
          activeGoals.map((goal, index) => {
            const isCompleted = isGoalCompleted(goal.id, targetDate);
            return (
              <EditableItem
                key={goal.id}
                id={goal.id}
                name={goal.name}
                onRename={handleRename}
                onDelete={handleDelete}
                onMoveUp={handleMoveUp}
                onMoveDown={handleMoveDown}
                canMoveUp={index > 0}
                canMoveDown={index < activeGoals.length - 1}
                disabled={viewingYesterday}
              >
                <div 
                  className={cn(
                    'flex items-center gap-3 p-2.5 pr-8 rounded-md border transition-all click-snap',
                    isCompleted 
                      ? 'bg-primary/5 border-primary/20 opacity-70' 
                      : 'bg-card border-border hover:border-primary/30'
                  )}
                >
                  <HabitCheckbox 
                    checked={isCompleted} 
                    onChange={() => toggleLog.mutate({
                      goalId: goal.id,
                      date: targetDate
                    })}
                    variant="filled"
                    size="md"
                  />
                  <span className={cn(
                    'flex-1 text-sm font-medium truncate transition-all',
                    isCompleted && 'animate-strikethrough text-muted-foreground'
                  )}>
                    {goal.name}
                  </span>
                  {isCompleted && (
                    <CheckCircle2 size={16} className="text-primary flex-shrink-0 animate-check-pop" />
                  )}
                </div>
              </EditableItem>
            );
          })
        )}

        {!viewingYesterday && (
          <AddItemForm 
            placeholder="Přidat denní úkol" 
            onAdd={name => createGoal.mutate({ name })} 
            disabled={!canAddGoal} 
          />
        )}

        {!viewingYesterday && activeGoals.length >= 3 && (
          <p className="text-[10px] text-muted-foreground/60 text-center animate-fade-in italic">
            Tři úkoly obvykle stačí na dobrý den.
          </p>
        )}

        {!viewingYesterday && hasYesterdayGoals && (
          <button
            onClick={() => setViewingYesterday(true)}
            className="w-full text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors pt-2 text-center"
          >
            Zobrazit včerejší úkoly
          </button>
        )}
      </CardContent>
    </Card>
  );
}
