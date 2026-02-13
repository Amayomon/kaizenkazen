import { useMonthlyFocus } from '@/hooks/useMonthlyFocus';
import { Navigation } from 'lucide-react';

const MONTH_NAMES_CS = [
  'Leden', 'Únor', 'Březen', 'Duben', 'Květen', 'Červen',
  'Červenec', 'Srpen', 'Září', 'Říjen', 'Listopad', 'Prosinec',
];

export function MonthlyDirection() {
  const { focusText, isLoading, currentMonth } = useMonthlyFocus();

  if (isLoading) return null;

  const monthName = MONTH_NAMES_CS[currentMonth - 1];

  return (
    <div className="py-3 depth-1">
      <div className="flex items-center gap-2 mb-1">
        <Navigation size={12} className="text-muted-foreground/40" />
        <span className="text-[10px] font-medium text-muted-foreground/50 uppercase tracking-wider">
          {monthName} – směr
        </span>
      </div>
      {focusText ? (
        <p className="text-sm text-foreground/60 italic leading-relaxed">
          {focusText}
        </p>
      ) : (
        <p className="text-xs text-muted-foreground/30 italic">
          Nastav měsíční směr v Nastavení.
        </p>
      )}
    </div>
  );
}
