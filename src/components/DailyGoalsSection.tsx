import { useState, useRef } from 'react';
import { Target, CheckCircle2, ChevronLeft, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HabitCheckbox } from '@/components/HabitCheckbox';
import { AddItemForm } from '@/components/AddItemForm';
import { EmptyState } from '@/components/EmptyState';
import { useDailyGoals } from '@/hooks/useDailyGoals';
import { getTodayDateString } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { format, subDays } from 'date-fns';
import { useLanguage } from '@/i18n/LanguageContext';

function SwipeToDelete({ onDelete, disabled, children, deleteLabel }: { onDelete: () => void; disabled?: boolean; children: React.ReactNode; deleteLabel: string }) {
  const startX = useRef(0);
  const currentX = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);
  const [showDelete, setShowDelete] = useState(false);

  if (disabled) return <>{children}</>;

  const handleTouchStart = (e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX;
    currentX.current = startX.current;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    currentX.current = e.touches[0].clientX;
    const diff = startX.current - currentX.current;
    const clamped = Math.max(0, Math.min(diff, 80));
    setOffset(clamped);
  };

  const handleTouchEnd = () => {
    if (offset > 50) {
      setShowDelete(true);
      setOffset(64);
    } else {
      setOffset(0);
      setShowDelete(false);
    }
  };

  const handleDelete = () => {
    onDelete();
    setOffset(0);
    setShowDelete(false);
  };

  const handleClose = () => {
    setOffset(0);
    setShowDelete(false);
  };

  return (
    <div ref={containerRef} className="relative overflow-hidden rounded-md">
      {/* Delete background */}
      <div className="absolute inset-y-0 right-0 flex items-center justify-end bg-destructive/10 rounded-md w-full">
        {showDelete && (
          <button onClick={handleDelete} className="flex items-center gap-1 px-4 text-destructive text-xs font-medium">
            <Trash2 size={14} />
            {deleteLabel}
          </button>
        )}
      </div>
      {/* Foreground content */}
      <div
        className="relative bg-card transition-transform"
        style={{ transform: `translateX(-${offset}px)`, transition: offset === 0 || showDelete ? 'transform 0.2s ease' : 'none' }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={showDelete ? handleClose : undefined}
      >
        {children}
      </div>
    </div>
  );
}

export function DailyGoalsSection() {
  const [viewingYesterday, setViewingYesterday] = useState(false);
  const { t } = useLanguage();
  
  const today = getTodayDateString();
  const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd');
  
  const targetDate = viewingYesterday ? yesterday : today;
  
  const {
    goals,
    isLoading,
    createGoal,
    
    deleteGoal,
    toggleLog,
    isGoalCompleted,
    canAddGoal,
    maxGoals
  } = useDailyGoals(targetDate);

  const activeGoals = goals.filter(g => g.is_active);

  const { goals: yesterdayGoals } = useDailyGoals(yesterday);
  const hasYesterdayGoals = yesterdayGoals.length > 0;

  const handleDelete = (id: string) => {
    deleteGoal.mutate(id);
  };

  if (isLoading) {
    return (
      <Card className="h-fit border-foreground/10 bg-card">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="flex items-center gap-2 text-base">
            <Target size={18} className="text-foreground" />
            {t('daily.title')}
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <div className="h-20 flex items-center justify-center text-muted-foreground text-sm">
            {t('common.loading')}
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
          {t('daily.title')}
          {viewingYesterday && (
            <span className="ml-auto text-xs font-normal text-muted-foreground/70 italic">
              {t('daily.yesterday')}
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
            {t('daily.backToToday')}
          </button>
        )}

        {activeGoals.length === 0 ? (
          <EmptyState 
            icon={Target} 
            title={viewingYesterday ? t('daily.emptyYesterday') : t('daily.emptyToday')} 
            description={viewingYesterday ? t('daily.emptyYesterdayDesc') : t('daily.emptyTodayDesc')}
          />
        ) : (
          activeGoals.map((goal, index) => {
            const isCompleted = isGoalCompleted(goal.id, targetDate);
            return (
              <SwipeToDelete
                key={goal.id}
                onDelete={() => handleDelete(goal.id)}
                disabled={viewingYesterday}
                deleteLabel={t('common.delete')}
              >
                <div 
                  className={cn(
                    'flex items-center gap-3 p-2.5 rounded-md border transition-all click-snap',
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
              </SwipeToDelete>
            );
          })
        )}

        {!viewingYesterday && (
          <AddItemForm 
            placeholder={t('daily.add')} 
            onAdd={name => createGoal.mutate({ name })} 
            disabled={!canAddGoal} 
          />
        )}

        {!viewingYesterday && activeGoals.length >= 3 && (
          <p className="text-[10px] text-muted-foreground/60 text-center animate-fade-in italic">
            {t('daily.threeEnough')}
          </p>
        )}

        {!viewingYesterday && hasYesterdayGoals && (
          <button
            onClick={() => setViewingYesterday(true)}
            className="w-full text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors pt-2 text-center"
          >
            {t('daily.showYesterday')}
          </button>
        )}
      </CardContent>
    </Card>
  );
}
