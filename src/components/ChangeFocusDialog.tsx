import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useDailyGoals } from '@/hooks/useDailyGoals';
import { useHabits } from '@/hooks/useHabits';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';

interface ChangeFocusDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (taskText: string) => void;
  currentTask?: string;
}

export function ChangeFocusDialog({ open, onOpenChange, onSelect, currentTask }: ChangeFocusDialogProps) {
  const [customText, setCustomText] = useState('');
  const { activeGoals } = useDailyGoals();
  const { activeHabits } = useHabits();
  const { t } = useLanguage();

  const handleSelect = (text: string) => {
    onSelect(text);
    onOpenChange(false);
    setCustomText('');
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = customText.trim();
    if (text) handleSelect(text);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-base font-medium">{t('focus.changeTitle')}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          <form onSubmit={handleCustomSubmit}>
            <Input
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder={t('focus.customPlaceholder')}
              autoFocus
              className="text-sm"
            />
          </form>

          {activeGoals.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground/60 uppercase tracking-wide px-1">{t('focus.dailyGoalsHeading')}</p>
              {activeGoals.map((goal) => (
                <button
                  key={goal.id}
                  onClick={() => handleSelect(goal.name)}
                  disabled={goal.name === currentTask}
                  className={cn(
                    'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                    goal.name === currentTask
                      ? 'text-muted-foreground/40 cursor-default'
                      : 'hover:bg-muted/20 text-foreground'
                  )}
                >
                  {goal.name}
                </button>
              ))}
            </div>
          )}

          {activeHabits.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground/60 uppercase tracking-wide px-1">{t('focus.habitsHeading')}</p>
              {activeHabits.map((habit) => (
                <button
                  key={habit.id}
                  onClick={() => handleSelect(habit.name)}
                  disabled={habit.name === currentTask}
                  className={cn(
                    'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                    habit.name === currentTask
                      ? 'text-muted-foreground/40 cursor-default'
                      : 'hover:bg-muted/20 text-foreground'
                  )}
                >
                  {habit.emoji && <span className="mr-2">{habit.emoji}</span>}
                  {habit.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
