import { useState } from 'react';
import { Calendar, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AddItemForm } from '@/components/AddItemForm';
import { EmptyState } from '@/components/EmptyState';
import { EditableItem } from '@/components/EditableItem';
import { useWeeklyGoals } from '@/hooks/useWeeklyGoals';
import { cn } from '@/lib/utils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

export function WeeklyGoalsSection() {
  const [isOpen, setIsOpen] = useState(true);
  
  const {
    goals: weeklyGoals,
    isLoading,
    createGoal: createWeeklyGoal,
    updateGoal: updateWeeklyGoal,
    deleteGoal: deleteWeeklyGoal,
    toggleCompleted,
    canAddGoal: canAddWeeklyGoal,
    maxGoals: maxWeeklyGoals
  } = useWeeklyGoals();

  const handleWeeklyRename = (id: string, newName: string) => {
    updateWeeklyGoal.mutate({ id, name: newName });
  };

  const handleWeeklyDelete = (id: string) => {
    deleteWeeklyGoal.mutate(id);
  };

  if (isLoading) {
    return (
      <Card className="h-fit border-muted/30 bg-transparent">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="flex items-center gap-2 text-base text-muted-foreground/70">
            <Calendar size={16} className="text-muted-foreground/50" />
            Weekly Goals
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <div className="h-20 flex items-center justify-center text-muted-foreground/40 text-sm">
            Loading...
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="h-fit border-muted/30 bg-transparent depth-1">
        <CardHeader className="pb-2 pt-4 px-4">
          <CollapsibleTrigger asChild>
            <button className="flex items-center justify-between w-full group">
              <CardTitle className="flex items-center gap-2 text-base text-muted-foreground/70">
                <Calendar size={16} className="text-muted-foreground/50" />
                Weekly Goals
                <span className="text-xs font-normal text-muted-foreground/40">
                  ({weeklyGoals.length}/{maxWeeklyGoals})
                </span>
              </CardTitle>
              <span className="text-muted-foreground/40 group-hover:text-muted-foreground/60 transition-colors">
                {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </span>
            </button>
          </CollapsibleTrigger>
        </CardHeader>
        <CollapsibleContent>
          <CardContent className="space-y-1.5 px-4 pb-4">
            {weeklyGoals.length === 0 ? (
              <EmptyState 
                icon={Calendar} 
                title="No weekly goals" 
                description="Set weekly focus items" 
              />
            ) : (
              weeklyGoals.map((goal) => (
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
                      'flex items-center gap-2 p-2 pr-8 rounded-md transition-all',
                      goal.is_completed
                        ? 'opacity-60'
                        : 'hover:bg-muted/10'
                    )}
                  >
                    <button
                      onClick={() => toggleCompleted.mutate(goal.id)}
                      className={cn(
                        'w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0 transition-all',
                        goal.is_completed
                          ? 'border-muted-foreground/30 bg-muted/30'
                          : 'border-muted-foreground/20 hover:border-muted-foreground/40'
                      )}
                    >
                      {goal.is_completed && (
                        <CheckCircle2 size={12} className="text-muted-foreground/50" />
                      )}
                    </button>
                    <span
                      className={cn(
                        'flex-1 text-sm text-muted-foreground/70 truncate',
                        goal.is_completed && 'line-through text-muted-foreground/40'
                      )}
                    >
                      {goal.name}
                    </span>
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
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
