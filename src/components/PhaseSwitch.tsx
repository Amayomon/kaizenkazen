import { Sunrise, Sun, Moon, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';
import type { DayPhase } from '@/lib/dayPhase';
import type { TranslationKey } from '@/i18n/translations';

interface PhaseSwitchProps {
  value: DayPhase;
  onChange: (phase: DayPhase) => void;
  /** Flush with the header line above (flat top, rounded bottom). */
  attached?: boolean;
  /** Desktop look: icons, time ranges, bigger targets. */
  size?: 'sm' | 'lg';
}

const PHASES: DayPhase[] = ['morning', 'day', 'evening'];

const PHASE_META: Record<DayPhase, { icon: LucideIcon; range: string }> = {
  morning: { icon: Sunrise, range: '5–10' },
  day: { icon: Sun, range: '10–20' },
  evening: { icon: Moon, range: '20–5' },
};

export function PhaseSwitch({ value, onChange, attached = false, size = 'sm' }: PhaseSwitchProps) {
  const { t } = useLanguage();

  if (size === 'lg') {
    return (
      <div role="tablist" className="inline-flex gap-0.5 rounded-xl bg-muted/20 p-1">
        {PHASES.map((p) => {
          const { icon: Icon, range } = PHASE_META[p];
          const active = value === p;
          return (
            <button
              key={p}
              role="tab"
              aria-selected={active}
              onClick={() => onChange(p)}
              className={cn(
                'flex h-11 items-center gap-2 rounded-lg border px-4 text-[15px] transition-colors',
                active
                  ? 'border-border/60 bg-card font-bold text-foreground shadow-sm'
                  : 'border-transparent text-foreground/70 hover:text-foreground',
              )}
            >
              <Icon size={16} strokeWidth={1.75} />
              {t(`phase.${p}` as TranslationKey)}
              <span className="text-xs font-normal text-foreground/60 tabular-nums">{range}</span>
            </button>
          );
        })}
      </div>
    );
  }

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
