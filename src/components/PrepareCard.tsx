import { useEffect, useRef, useState } from 'react';
import { Shield } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useDailyIntention } from '@/hooks/useDailyIntention';
import { useLanguage } from '@/i18n/LanguageContext';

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
    <Card className="border-foreground/10 bg-card">
      <CardContent className="py-3 px-4 space-y-2">
        <div className="flex items-center gap-2 text-muted-foreground/70">
          <Shield size={14} />
          <span className="text-xs font-medium uppercase tracking-wide">{t('prepare.label')}</span>
        </div>
        <Input
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={handleBlur}
          placeholder={t('prepare.placeholder')}
          maxLength={160}
          enterKeyHint="done"
          disabled={isLoading}
          className="border-border/40 bg-transparent text-base placeholder:text-muted-foreground/40"
        />
      </CardContent>
    </Card>
  );
}
