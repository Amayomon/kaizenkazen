import { useEffect, useState } from 'react';
import { Check, Moon } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useHabits } from '@/hooks/useHabits';
import { usePrimaryFocus } from '@/hooks/usePrimaryFocus';
import { useDailyReflection, type ReflectionInput } from '@/hooks/useDailyReflection';
import { getTodayDateString } from '@/lib/dates';
import { useLanguage } from '@/i18n/LanguageContext';

const EMPTY: ReflectionInput = { went_well: '', went_badly: '', neglected: '' };

export function EveningReview() {
  const { t } = useLanguage();
  const today = getTodayDateString();
  const { activeHabits, isHabitCompleted } = useHabits();
  const { focus } = usePrimaryFocus();
  const { reflection, isLoading, save } = useDailyReflection();
  const [form, setForm] = useState<ReflectionInput>(EMPTY);

  useEffect(() => {
    if (!isLoading) {
      setForm({
        went_well: reflection?.went_well ?? '',
        went_badly: reflection?.went_badly ?? '',
        neglected: reflection?.neglected ?? '',
      });
    }
  }, [reflection, isLoading]);

  const done = activeHabits.filter((h) => isHabitCompleted(h.id, today)).length;
  const focusLabel = !focus
    ? t('evening.focusNone')
    : focus.is_completed
      ? t('evening.focusDone')
      : t('evening.focusNotDone');

  const handleSave = () => {
    save.mutate(form, {
      onSuccess: () => toast.success(t('evening.saved')),
      onError: () => toast.error(t('evening.saveError')),
    });
  };

  const questions: { key: keyof ReflectionInput; label: string }[] = [
    { key: 'went_well', label: t('evening.q1') },
    { key: 'went_badly', label: t('evening.q2') },
    { key: 'neglected', label: t('evening.q3') },
  ];

  return (
    <div className="space-y-3">
      <Card className="border-foreground/10 bg-card">
        <CardContent className="py-3 px-4">
          <div className="flex items-center gap-2 text-muted-foreground/70 mb-2">
            <Moon size={14} />
            <span className="text-xs font-medium uppercase tracking-wide">{t('evening.summary')}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-muted/40 px-3 py-2">
              <div className="text-xs text-muted-foreground">{t('evening.habits')}</div>
              <div className="text-base font-medium tabular-nums">{done} / {activeHabits.length}</div>
            </div>
            <div className="rounded-lg bg-muted/40 px-3 py-2">
              <div className="text-xs text-muted-foreground">{t('evening.focus')}</div>
              <div className="text-base font-medium flex items-center gap-1">
                {focus?.is_completed && <Check size={16} className="text-primary" />}
                {focusLabel}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-foreground/10 bg-card" style={{ borderLeft: '3px solid #0F6E56' }}>
        <CardContent className="py-3 px-4 space-y-3">
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground/70">
            {t('evening.title')}
          </span>
          {questions.map((q) => (
            <label key={q.key} className="block space-y-1">
              <span className="text-sm text-foreground">{q.label}</span>
              <Input
                value={form[q.key]}
                onChange={(e) => setForm((f) => ({ ...f, [q.key]: e.target.value }))}
                placeholder={t('evening.placeholder')}
                maxLength={200}
                disabled={isLoading}
                className="border-border/40 bg-transparent text-base placeholder:text-muted-foreground/40"
              />
            </label>
          ))}
          <div className="flex justify-end">
            <Button size="sm" variant="outline" onClick={handleSave} disabled={save.isPending}>
              {t('evening.save')}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
