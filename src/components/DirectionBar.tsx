import { useAnnualCompass } from '@/hooks/useAnnualCompass';
import { useMonthlyFocus } from '@/hooks/useMonthlyFocus';
import { Compass, Navigation } from 'lucide-react';

const MONTH_NAMES_CS = [
  'Leden', 'Únor', 'Březen', 'Duben', 'Květen', 'Červen',
  'Červenec', 'Srpen', 'Září', 'Říjen', 'Listopad', 'Prosinec',
];

export function DirectionBar() {
  const { compassText, isLoading: compassLoading } = useAnnualCompass();
  const { focusText, isLoading: monthlyLoading, currentMonth } = useMonthlyFocus();

  if (compassLoading || monthlyLoading) return null;

  const monthName = MONTH_NAMES_CS[currentMonth - 1];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 depth-1">
      {/* Roční kompas */}
      <div className="py-2">
        <div className="flex items-center gap-1.5 mb-1">
          <Compass size={11} className="text-muted-foreground/40" />
          <span className="text-[10px] font-medium text-muted-foreground/45 uppercase tracking-wider">
            Roční kompas
          </span>
        </div>
        {compassText ? (
          <p className="text-sm text-foreground/55 italic leading-relaxed">
            {compassText}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground/25 italic">
            Nastav v Nastavení.
          </p>
        )}
      </div>

      {/* Směr měsíce */}
      <div className="py-2">
        <div className="flex items-center gap-1.5 mb-1">
          <Navigation size={11} className="text-muted-foreground/40" />
          <span className="text-[10px] font-medium text-muted-foreground/45 uppercase tracking-wider">
            {monthName} – směr
          </span>
        </div>
        {focusText ? (
          <p className="text-sm text-foreground/55 italic leading-relaxed">
            {focusText}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground/25 italic">
            Nastav v Nastavení.
          </p>
        )}
      </div>
    </div>
  );
}
