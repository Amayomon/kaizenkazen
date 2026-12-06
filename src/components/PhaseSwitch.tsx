import { Sunrise, Sun, Moon, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';
import { phaseRange, type DayPhase } from '@/lib/dayPhase';
import { useDayPhase } from '@/hooks/useDayPhase';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { TranslationKey } from '@/i18n/translations';

interface PhaseSwitchProps {
  value: DayPhase;
  onChange: (phase: DayPhase) => void;
  /** Flush with the header line above (flat top, rounded bottom). */
  attached?: boolean;
  /** 'header': kompaktní verze s ikonami a časy do horní lišty na PC. */
  size?: 'sm' | 'header';
}

const PHASES: DayPhase[] = ['morning', 'day', 'evening'];

const PHASE_ICONS: Record<DayPhase, LucideIcon> = {
  morning: Sunrise,
  day: Sun,
  evening: Moon,
};

export function PhaseSwitch({ value, onChange, attached = false, size = 'sm' }: PhaseSwitchProps) {
  const { t } = useLanguage();

  const { times } = useDayPhase();

  if (size === 'header') {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div role="tablist" aria-label={t('phase.label')} className="inline-flex gap-0.5 rounded-xl bg-muted/20 p-[3px]">
            {PHASES.map((p) => {
              const Icon = PHASE_ICONS[p];
              const active = value === p;
              return (
                <button
                  key={p}
                  role="tab"
                  aria-selected={active}
                  aria-label={t(`phase.${p}` as TranslationKey)}
                  onClick={() => onChange(p)}
                  className={cn(
                    'flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-sm transition-colors',
                    active
                      ? 'border-border/60 bg-card font-bold text-foreground shadow-sm'
                      : 'border-transparent text-foreground/70 hover:text-foreground',
                  )}
                >
                  <Icon size={15} strokeWidth={1.75} />
                  <span className="hidden lg:inline">{t(`phase.${p}` as TranslationKey)}</span>
                </button>
              );
            })}
          </div>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="space-y-1">
          <p className="tabular-nums">
            {PHASES.map((p) => `${t(`phase.${p}` as TranslationKey)} ${phaseRange(p, times)}`).join(' · ')}
          </p>
          <p className="text-muted-foreground">{t('phase.autoHint')}</p>
        </TooltipContent>
      </Tooltip>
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
