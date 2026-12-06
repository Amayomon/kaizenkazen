import { useEffect, useRef, useState } from 'react';
import { Shield } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useDailyIntention } from '@/hooks/useDailyIntention';
import { useLanguage } from '@/i18n/LanguageContext';
import { BreathShortcut } from '@/components/BreathShortcut';

// Ranní praemeditatio malorum — ukládá se do daily_intentions
export function PrepareCard() {
  const { intention, isLoading, saveIntention } = useDailyIntention();
  const [value, setValue] = useState(intention);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  const { t } = useLanguage();

  useEffect(() => {
    if (!isLoading) setValue(intention);
  }, [intention, isLoading]);

  const handleChange = (v: string) => {
    setValue(v);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => saveIntention.mutate(v), 800);
  };

  const handleBlur = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (value !== intention) saveIntention.mutate(value);
  };

  return (
    <Card className="border-foreground/10 bg-card md:rounded-2xl">
      <CardContent className="py-3 px-4 space-y-2 md:py-5 md:px-6 md:space-y-3.5">
        <div className="flex items-center gap-2 text-muted-foreground/70 md:text-foreground/60">
          <Shield size={14} />
          <span className="text-xs font-medium uppercase tracking-wide md:text-[11px] md:font-bold md:tracking-[0.14em]">{t('prepare.label')}</span>
        </div>
        <Input
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={handleBlur}
          placeholder={t('prepare.placeholder')}
          maxLength={160}
          enterKeyHint="done"
          disabled={isLoading}
          aria-label={t('prepare.label')}
          className="border-border/40 bg-transparent text-base md:h-14 md:rounded-xl md:px-4 md:text-lg placeholder:text-muted-foreground/40"
        />
        <BreathShortcut technique="box" />
      </CardContent>
    </Card>
  );
}
