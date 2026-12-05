import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';
import type { DayPhase } from '@/lib/dayPhase';
import type { TranslationKey } from '@/i18n/translations';

interface PhaseSwitchProps {
  value: DayPhase;
  onChange: (phase: DayPhase) => void;
  /** Flush with the header line above (flat top, rounded bottom). */
  attached?: boolean;
}

const PHASES: DayPhase[] = ['morning', 'day', 'evening'];

export function PhaseSwitch({ value, onChange, attached = false }: PhaseSwitchProps) {
  const { t } = useLanguage();
  return (
    <div
      role="tablist"
      className={cn(
        'flex bg-muted/40 p-0.5 text-xs',
        attached ? 'rounded-b-lg rounded-t-none' : 'rounded-lg',
      )}
    >
      {PHASES.map((p) => (
        <button
          key={p}
          role="tab"
          aria-selected={value === p}
          onClick={() => onChange(p)}
          className={cn(
            'flex-1 rounded-md py-1.5 transition-colors',
            value === p
              ? 'bg-card text-foreground shadow-sm border border-border/40'
              : 'text-muted-foreground',
          )}
        >
          {t(`phase.${p}` as TranslationKey)}
        </button>
      ))}
    </div>
  );
}
