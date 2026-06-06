import { useState } from 'react';
import { ArrowRight, X, Check, Layers, MapPin, Ban } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useWeeklyRollover, UnfinishedGoal } from '@/hooks/useWeeklyRollover';
import { useLanguage } from '@/i18n/LanguageContext';

function EscalationPanel({ goal, onSplit, onMoveToMonthly, onCancel, t }: {
  goal: UnfinishedGoal;
  onSplit: () => void;
  onMoveToMonthly: () => void;
  onCancel: () => void;
  t: (k: any, v?: any) => string;
}) {
  return (
    <div className="space-y-2 p-3 rounded-lg bg-muted/20 border border-muted/30">
      <div className="flex items-start gap-2">
        <span className="text-sm text-muted-foreground/70 flex-1">{goal.name}</span>
      </div>
      <p className="text-xs text-muted-foreground/50 italic">
        {t('rollover.openFor', { count: goal.rollover_count })}
      </p>
      <div className="flex flex-col gap-1.5 pt-1">
        <button
          onClick={onSplit}
          className="flex items-center gap-2 text-xs text-muted-foreground/60 hover:text-muted-foreground transition-colors py-1.5 px-2 rounded hover:bg-muted/20"
        >
          <Layers size={12} />
          {t('rollover.split')}
        </button>
        <button
          onClick={onMoveToMonthly}
          className="flex items-center gap-2 text-xs text-muted-foreground/60 hover:text-muted-foreground transition-colors py-1.5 px-2 rounded hover:bg-muted/20"
        >
          <MapPin size={12} />
          {t('rollover.moveToMonthly')}
        </button>
        <button
          onClick={onCancel}
          className="flex items-center gap-2 text-xs text-muted-foreground/60 hover:text-muted-foreground transition-colors py-1.5 px-2 rounded hover:bg-muted/20"
        >
          <Ban size={12} />
          {t('rollover.cancelUnrealistic')}
        </button>
      </div>
    </div>
  );
}

function StandardPanel({ goal, onRollover, onCancel, t }: {
  goal: UnfinishedGoal;
  onRollover: () => void;
  onCancel: () => void;
  t: (k: any) => string;
}) {
  return (
    <div className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/10 hover:bg-muted/20 transition-colors">
      <span className="text-sm text-muted-foreground/70 flex-1 truncate">{goal.name}</span>
      <button
        onClick={onRollover}
        className="flex items-center gap-1 text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors px-2 py-1 rounded hover:bg-muted/20"
        title={t('rollover.carryTitle')}
      >
        <ArrowRight size={12} />
        <span className="hidden sm:inline">{t('rollover.carry')}</span>
      </button>
      <button
        onClick={onCancel}
        className="flex items-center gap-1 text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors px-2 py-1 rounded hover:bg-muted/20"
        title={t('rollover.cancelTitle')}
      >
        <X size={12} />
        <span className="hidden sm:inline">{t('common.cancel')}</span>
      </button>
    </div>
  );
}

export function WeeklyRolloverPanel() {
  const {
    unfinishedGoals,
    needsRollover,
    isLoading,
    rolloverGoal,
    cancelGoal,
    moveToMonthlyFocus,
    closeWeek,
  } = useWeeklyRollover();
  const { t } = useLanguage();

  const [resolved, setResolved] = useState<Set<string>>(new Set());

  if (isLoading || !needsRollover) return null;

  const visibleGoals = unfinishedGoals.filter(g => !resolved.has(g.id));

  if (visibleGoals.length === 0 && resolved.size > 0) {
    return (
      <Card className="border-muted/30 bg-transparent shadow-none">
        <CardContent className="py-4 text-center">
          <p className="text-sm text-muted-foreground/50">{t('rollover.closed')}</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3 text-xs border-muted/30"
            onClick={() => closeWeek.mutate()}
            disabled={closeWeek.isPending}
          >
            <Check size={14} className="mr-1.5" />
            {t('rollover.confirmClose')}
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (visibleGoals.length === 0) return null;

  const markResolved = (id: string) => {
    setResolved(prev => new Set(prev).add(id));
  };

  const handleRollover = (goal: UnfinishedGoal) => {
    rolloverGoal.mutate(goal, { onSuccess: () => markResolved(goal.id) });
  };

  const handleCancel = (goal: UnfinishedGoal) => {
    cancelGoal.mutate(goal.id, { onSuccess: () => markResolved(goal.id) });
  };

  const handleMoveToMonthly = (goal: UnfinishedGoal) => {
    moveToMonthlyFocus.mutate(goal, { onSuccess: () => markResolved(goal.id) });
  };

  const handleSplit = (goal: UnfinishedGoal) => {
    cancelGoal.mutate(goal.id, { onSuccess: () => markResolved(goal.id) });
  };

  return (
    <Card className="border-muted/30 bg-transparent shadow-none">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-base font-medium text-muted-foreground/70">
          {t('rollover.title')}
        </CardTitle>
        <p className="text-xs text-muted-foreground/40 mt-1">
          {t('rollover.subtitle')}
        </p>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-2">
        {visibleGoals.map(goal =>
          goal.rollover_count >= 3 ? (
            <EscalationPanel
              key={goal.id}
              goal={goal}
              onSplit={() => handleSplit(goal)}
              onMoveToMonthly={() => handleMoveToMonthly(goal)}
              onCancel={() => handleCancel(goal)}
              t={t}
            />
          ) : (
            <StandardPanel
              key={goal.id}
              goal={goal}
              onRollover={() => handleRollover(goal)}
              onCancel={() => handleCancel(goal)}
              t={t}
            />
          )
        )}

        <div className="pt-2">
          <Button
            variant="outline"
            size="sm"
            className="w-full text-xs border-muted/30 hover:bg-muted/20"
            onClick={() => closeWeek.mutate()}
            disabled={closeWeek.isPending || visibleGoals.length > 0}
          >
            <Check size={14} className="mr-1.5" />
            {t('rollover.close')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
