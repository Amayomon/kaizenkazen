import { useMonthlyFocus } from '@/hooks/useMonthlyFocus';
import { Navigation } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { getMonthName } from '@/lib/dates';

export function MonthlyDirection() {
  const { focusText, isLoading, currentMonth } = useMonthlyFocus();
  const { t } = useLanguage();

  if (isLoading) return null;

  const monthName = getMonthName(currentMonth - 1);

  return (
    <div className="py-3 depth-1">
      <div className="flex items-center gap-2 mb-1">
        <Navigation size={12} className="text-muted-foreground/40" />
        <span className="text-[10px] font-medium text-muted-foreground/50 uppercase tracking-wider">
          {monthName} – {t('direction.monthSuffix')}
        </span>
      </div>
      {focusText ? (
        <p className="text-sm text-foreground/60 italic leading-relaxed">
          {focusText}
        </p>
      ) : (
        <p className="text-xs text-muted-foreground/30 italic">
          {t('direction.notSet')}
        </p>
      )}
    </div>
  );
}
