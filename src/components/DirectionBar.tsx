import { useState } from 'react';
import { useAnnualCompass } from '@/hooks/useAnnualCompass';
import { useMonthlyFocus } from '@/hooks/useMonthlyFocus';
import { Compass, Navigation, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';
import { useIsMobile } from '@/hooks/use-mobile';
import { useLanguage } from '@/i18n/LanguageContext';
import { getMonthName } from '@/lib/dates';

export function DirectionBar() {
  const { compassText, isLoading: compassLoading } = useAnnualCompass();
  const { focusText, isLoading: monthlyLoading, currentMonth } = useMonthlyFocus();
  const isMobile = useIsMobile();
  const [isOpen, setIsOpenState] = useState(() => {
    try { return localStorage.getItem('kaizen.directionOpen') !== 'false'; } catch { return true; }
  });
  const setIsOpen = (open: boolean) => {
    setIsOpenState(open);
    try { localStorage.setItem('kaizen.directionOpen', String(open)); } catch { /* ignore */ }
  };
  const { t } = useLanguage();

  if (compassLoading || monthlyLoading) return null;

  const monthName = getMonthName(currentMonth - 1);
  const hasCompass = !!compassText;
  const hasMonthly = !!focusText;

  if (!isMobile) return <DirectionCard />;

  const preview = hasMonthly ? focusText : compassText;

  return (
    <section className="rounded-xl border border-foreground/10 bg-card px-3.5 py-2.5">
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="w-full flex items-center gap-2 text-left"
      >
        <Compass size={14} className="text-muted-foreground/70 shrink-0" />
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground/80 shrink-0">
          {t('direction.title')}
        </span>
        {!isOpen && preview && (
          <span className="flex-1 min-w-0 truncate text-sm text-foreground/70">{preview}</span>
        )}
        <ChevronDown
          size={16}
          className={cn(
            'ml-auto text-muted-foreground/60 transition-transform duration-200 shrink-0',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      <div
        className={cn(
          'grid transition-[grid-template-rows] duration-200 ease-out',
          isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        )}
      >
        <div className="overflow-hidden">
          <div className="pt-2 space-y-2">
            <div>
              <div className="text-[11px] uppercase tracking-wide text-muted-foreground/60 mb-0.5">
                {t('direction.annualCompass')}
              </div>
              {hasCompass ? (
                <p className="text-[13px] text-foreground/85 leading-snug">{compassText}</p>
              ) : (
                <Link to="/settings" className="text-sm text-primary">{t('direction.setCompass')}</Link>
              )}
            </div>
            <div className="border-t border-border/40 pt-2">
              <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-muted-foreground/60 mb-0.5">
                <Navigation size={11} />
                <span>{monthName}</span>
              </div>
              {hasMonthly ? (
                <p className="text-[13px] text-foreground/85 leading-snug">{focusText}</p>
              ) : (
                <Link to="/settings" className="text-sm text-primary">
                  {t('direction.setMonth', { month: monthName })}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Desktop: full card with annual compass and the month's direction. */
export function DirectionCard({ onCollapse, className }: { onCollapse?: () => void; className?: string }) {
  const { compassText, isLoading: compassLoading } = useAnnualCompass();
  const { focusText, isLoading: monthlyLoading, currentMonth } = useMonthlyFocus();
  const { t } = useLanguage();

  if (compassLoading || monthlyLoading) return null;
  const monthName = getMonthName(currentMonth - 1);

  return (
    <section className={cn('relative grid grid-cols-2 gap-7 rounded-2xl border border-border/60 bg-card px-5 py-4', className)}>
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/60">
          <Compass size={15} strokeWidth={1.75} />
          {t('direction.annualCompass')}
        </div>
        {compassText ? (
          <p className="text-sm leading-relaxed text-foreground/85">{compassText}</p>
        ) : (
          <Link to="/settings" className="text-sm text-primary">{t('direction.setCompass')}</Link>
        )}
      </div>
      <div className="space-y-2.5 border-l border-border/60 pl-7">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/60">
          <Navigation size={15} strokeWidth={1.75} />
          <span className="capitalize">{monthName}</span>
        </div>
        {focusText ? (
          <p className="text-sm leading-relaxed text-foreground/85">{focusText}</p>
        ) : (
          <Link to="/settings" className="text-sm text-primary">{t('direction.setMonth', { month: monthName })}</Link>
        )}
      </div>
      {onCollapse && (
        <button
          onClick={onCollapse}
          aria-label={t('direction.title')}
          aria-expanded
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg text-foreground/60 hover:bg-muted/20 hover:text-foreground"
        >
          <ChevronUp size={16} />
        </button>
      )}
    </section>
  );
}

/** Desktop: one quiet line next to the phase switch; click to expand. */
export function DirectionCompact({ onExpand }: { onExpand: () => void }) {
  const { compassText, isLoading: compassLoading } = useAnnualCompass();
  const { focusText, isLoading: monthlyLoading, currentMonth } = useMonthlyFocus();
  const { t } = useLanguage();

  if (compassLoading || monthlyLoading) return null;
  if (!compassText && !focusText) return null;
  const monthName = getMonthName(currentMonth - 1);
  const label = 'text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/60 flex items-center gap-1.5 shrink-0';

  return (
    <button
      onClick={onExpand}
      aria-expanded={false}
      className="flex h-11 w-full min-w-0 items-center gap-3 rounded-xl border border-border/60 bg-card px-3.5 text-left text-sm text-foreground/85 transition-colors hover:border-border"
    >
      {compassText && (
        <>
          <span className={label}><Compass size={14} strokeWidth={1.75} />{t('direction.annualCompass')}</span>
          <span className="min-w-0 truncate">{compassText}</span>
        </>
      )}
      {compassText && focusText && <span aria-hidden className="text-foreground/40">·</span>}
      {focusText && (
        <>
          <span className={label}><Navigation size={14} strokeWidth={1.75} /><span className="capitalize">{monthName}</span></span>
          <span className="shrink-0 whitespace-nowrap">{focusText}</span>
        </>
      )}
      <ChevronDown size={15} className="ml-auto shrink-0 text-foreground/60" />
    </button>
  );
}
