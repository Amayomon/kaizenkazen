import { useState } from 'react';
import { useHabits } from '@/hooks/useHabits';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star, Pause } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useLanguage } from '@/i18n/LanguageContext';

export function WeeklyAdjustments() {
  const { activeHabits, updateHabit, primaryHabitId, setPrimaryHabit } = useHabits();
  const [selectedPrimary, setSelectedPrimary] = useState<string | null>(primaryHabitId);
  const { t } = useLanguage();

  const handleSetPrimary = (habitId: string) => {
    const newPrimary = selectedPrimary === habitId ? null : habitId;
    setSelectedPrimary(newPrimary);
    setPrimaryHabit.mutate(newPrimary, {
      onSuccess: () => {
        toast.success(newPrimary ? t('habits.primarySet') : t('habits.primaryRemoved'));
      }
    });
  };

  const handlePauseHabit = (habitId: string) => {
    updateHabit.mutate({ id: habitId, is_active: false }, {
      onSuccess: () => {
        toast.success(t('habits.paused'));
      }
    });
  };

  if (activeHabits.length === 0) return null;

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-medium">{t('adjustments.title')}</CardTitle>
        <p className="text-xs text-muted-foreground mt-1">
          {t('adjustments.subtitle')}
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {activeHabits.map(habit => (
          <div
            key={habit.id}
            className="flex items-center justify-between py-2 border-b border-border/30 last:border-0"
          >
            <div className="flex items-center gap-2 min-w-0">
              {selectedPrimary === habit.id && (
                <Star size={14} className="text-warning shrink-0 fill-warning" />
              )}
              <span className="text-sm text-foreground truncate">
                {habit.name}
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleSetPrimary(habit.id)}
                className={cn(
                  'h-7 px-2 text-xs',
                  selectedPrimary === habit.id
                    ? 'text-warning hover:text-warning'
                    : 'text-muted-foreground'
                )}
              >
                <Star size={14} className={cn(selectedPrimary === habit.id && 'fill-current')} />
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => handlePauseHabit(habit.id)}
                className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive"
              >
                <Pause size={14} />
              </Button>
            </div>
          </div>
        ))}

        <p className="text-xs text-muted-foreground/70 pt-2">
          {t('adjustments.legend')}
        </p>
      </CardContent>
    </Card>
  );
}
