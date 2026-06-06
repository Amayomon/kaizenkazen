import { useState, useEffect, useRef } from 'react';
import { useAnnualCompass } from '@/hooks/useAnnualCompass';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Compass } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';

export function AnnualCompass() {
  const { compassText, isLoading, saveCompass } = useAnnualCompass();
  const [localValue, setLocalValue] = useState(compassText);
  const [isFocused, setIsFocused] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout>();
  const { t } = useLanguage();

  // Sync local value when compass loads
  useEffect(() => {
    if (!isLoading) {
      setLocalValue(compassText);
    }
  }, [compassText, isLoading]);

  const handleChange = (value: string) => {
    setLocalValue(value);
    
    // Debounce save
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      saveCompass.mutate(value);
    }, 800);
  };

  const handleBlur = () => {
    setIsFocused(false);
    // Save immediately on blur
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    saveCompass.mutate(localValue);
  };

  return (
    <div className="py-4">
      <div className="flex items-center gap-2 mb-2">
        <Compass size={14} className="text-muted-foreground/50" />
        <label className="text-[10px] font-medium text-muted-foreground/60 uppercase tracking-wider">
          {t('settings.annualCompass.title')}
        </label>
      </div>
      <Input
        type="text"
        value={localValue}
        onChange={(e) => handleChange(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={handleBlur}
        placeholder={t('settings.annualCompass.placeholder')}
        maxLength={200}
        className={cn(
          'bg-transparent border-0 border-b border-border/20 rounded-none px-0 h-8',
          'text-sm text-foreground/70 placeholder:text-muted-foreground/30',
          'focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-primary/30',
          'transition-colors italic'
        )}
        disabled={isLoading}
      />
    </div>
  );
}
