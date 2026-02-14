import { useState } from 'react';
import { Calendar, CheckCircle2, ChevronDown, ChevronUp, ArrowRight, Focus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AddItemForm } from '@/components/AddItemForm';
import { EmptyState } from '@/components/EmptyState';
import { EditableItem } from '@/components/EditableItem';
import { useWeeklyGoals } from '@/hooks/useWeeklyGoals';
import { useDailyGoals } from '@/hooks/useDailyGoals';
import { usePrimaryFocus } from '@/hooks/usePrimaryFocus';
import { cn } from '@/lib/utils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import { toast } from 'sonner';

export function WeeklyGoalsSection() {
  const [isOpen, setIsOpen] = useState(false);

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

  const { createGoal: createDailyGoal } = useDailyGoals();
  const { setFocus } = usePrimaryFocus();

  const activeItems = weeklyGoals.filter(g => !g.is_completed);
  const completedItems = weeklyGoals.filter(g => g.is_completed);

  const handleWeeklyRename = (id: string, newName: string) => {
    updateWeeklyGoal.mutate({ id, name: newName });
  };

  const handleWeeklyDelete = (id: string) => {
    deleteWeeklyGoal.mutate(id);
  };

  const handleMoveToDailyGoals = (name: string) => {
    createDailyGoal.mutate({ name }, {
      onSuccess: () => toast.success('Přesunuto do denních cílů'),
    });
  };

  const handleSetAsPrimaryFocus = (name: string) => {
    setFocus.mutate(name, {
      onSuccess: () => toast.success('Nastaveno jako hlavní úkol'),
    });
  };

  if (isLoading) {
    return (
      <Card className="h-fit border-muted/30 bg-transparent">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="flex items-center gap-2 text-base text-muted-foreground/70">
            <Calendar size={16} className="text-muted-foreground/50" />
            Týdenní závazky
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
    <TooltipProvider>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <Card className="h-fit border-muted/30 bg-transparent depth-1">
          <CardHeader className="pb-2 pt-4 px-4">
            <CollapsibleTrigger asChild>
              <button className="flex items-center justify-between w-full group">
                <CardTitle className="flex items-center gap-2 text-base text-muted-foreground/70">
                  <Calendar size={16} className="text-muted-foreground/50" />
                  Týdenní závazky
                </CardTitle>
                <span className="text-muted-foreground/40 group-hover:text-muted-foreground/60 transition-colors">
                  {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </span>
              </button>
            </CollapsibleTrigger>
          </CardHeader>
          <CollapsibleContent>
            <CardContent className="space-y-1.5 px-4 pb-4">
              {/* Active items */}
              {activeItems.length === 0 && completedItems.length === 0 ? (
                <EmptyState
                  icon={Calendar}
                  title="Žádné závazky"
                  description="Přidej závazky na tento týden"
                />
              ) : (
                activeItems.map((goal) => (
                  <EditableItem
                    key={goal.id}
                    id={goal.id}
                    name={goal.name}
                    onRename={handleWeeklyRename}
                    onDelete={handleWeeklyDelete}
                    canMoveUp={false}
                    canMoveDown={false}
                  >
                    <div className="flex items-center gap-2 p-2 pr-8 rounded-md transition-all hover:bg-muted/10">
                      <button
                        onClick={() => toggleCompleted.mutate(goal.id)}
                        className="w-4 h-4 rounded-full border border-muted-foreground/20 hover:border-muted-foreground/40 flex items-center justify-center flex-shrink-0 transition-all"
                      />
                      <span className="flex-1 text-sm text-muted-foreground/70 truncate">
                        {goal.name}
                      </span>
                      {/* Action buttons */}
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleMoveToDailyGoals(goal.name); }}
                              className="p-1 rounded text-muted-foreground/30 hover:text-muted-foreground/60 transition-colors click-snap"
                            >
                              <ArrowRight size={12} />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent side="top"><p>Přesunout do dne</p></TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleSetAsPrimaryFocus(goal.name); }}
                              className="p-1 rounded text-muted-foreground/30 hover:text-muted-foreground/60 transition-colors click-snap"
                            >
                              <Focus size={12} />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent side="top"><p>Zvolit jako hlavní úkol</p></TooltipContent>
                        </Tooltip>
                      </div>
                    </div>
                  </EditableItem>
                ))
              )}

              <AddItemForm
                placeholder="Přidat závazek"
                onAdd={name => createWeeklyGoal.mutate({ name })}
                disabled={!canAddWeeklyGoal}
              />

              {activeItems.length + completedItems.length >= 6 && activeItems.length + completedItems.length <= 7 && (
                <p className="text-[10px] text-muted-foreground/40 text-center animate-fade-in italic pt-1">
                  Příliš mnoho závazků může rozmělnit pozornost.
                </p>
              )}

              {/* Vyřešeno section */}
              {completedItems.length > 0 && (
                <div className="pt-2 mt-2 border-t border-muted/15">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground/30 mb-1.5">
                    Vyřešeno
                  </p>
                  {completedItems.map((goal) => (
                    <div
                      key={goal.id}
                      className="flex items-center gap-2 p-1.5 rounded-md opacity-50"
                    >
                      <button
                        onClick={() => toggleCompleted.mutate(goal.id)}
                        className="w-4 h-4 rounded-full border border-muted-foreground/20 bg-muted/20 flex items-center justify-center flex-shrink-0 transition-all"
                      >
                        <CheckCircle2 size={10} className="text-muted-foreground/40" />
                      </button>
                      <span className="flex-1 text-sm text-muted-foreground/40 line-through truncate">
                        {goal.name}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>
    </TooltipProvider>
  );
}
