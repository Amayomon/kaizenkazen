import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useDailyReflection, type ReflectionInput } from '@/hooks/useDailyReflection';
import { useLanguage } from '@/i18n/LanguageContext';
import { useIsMobile } from '@/hooks/use-mobile';
import { BreathShortcut } from '@/components/BreathShortcut';

const EMPTY: ReflectionInput = { went_well: '', went_badly: '', neglected: '' };

// Senecova večerní zkouška — bez skóre a hodnocení dne, jen tři otázky.
export function EveningReview() {
  const { t } = useLanguage();
  const isMobile = useIsMobile();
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

  const fieldClass =
    'border-border/40 bg-transparent text-base placeholder:text-muted-foreground/40';

  return (
    <Card className="border-foreground/10 bg-card md:rounded-2xl" style={{ borderLeft: '3px solid #0F6E56' }}>
      <CardContent className="py-3 px-4 space-y-3 md:py-5 md:px-6 md:space-y-4">
        <span className="block text-xs font-medium uppercase tracking-wide text-muted-foreground/70 md:text-[11px] md:font-bold md:tracking-[0.14em] md:text-foreground/60">
          {t('evening.title')}
        </span>
        <div className="space-y-3 md:grid md:grid-cols-3 md:gap-5 md:space-y-0">
          {questions.map((q) => (
            <label key={q.key} className="block space-y-1 md:space-y-2">
              <span className="text-sm text-foreground md:text-[15px]">{q.label}</span>
              {isMobile ? (
                <Input
                  value={form[q.key]}
                  onChange={(e) => setForm((f) => ({ ...f, [q.key]: e.target.value }))}
                  placeholder={t('evening.placeholder')}
                  maxLength={200}
                  disabled={isLoading}
                  className={fieldClass}
                />
              ) : (
                <Textarea
                  value={form[q.key]}
                  onChange={(e) => setForm((f) => ({ ...f, [q.key]: e.target.value }))}
                  placeholder={t('evening.placeholder')}
                  maxLength={200}
                  rows={3}
                  disabled={isLoading}
                  className={`${fieldClass} resize-none rounded-xl`}
                />
              )}
            </label>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BreathShortcut technique="478" label="breath.shortcutEvening" />
          <Button size="sm" variant="outline" onClick={handleSave} disabled={save.isPending} className="md:h-11 md:px-5 md:font-bold">
            {t('evening.save')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
