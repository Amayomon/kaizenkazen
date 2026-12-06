import { useState } from 'react';
import { useAnnualCompass } from '@/hooks/useAnnualCompass';
import { useMonthlyFocus } from '@/hooks/useMonthlyFocus';
import { Compass, Navigation, ChevronDown } from 'lucide-react';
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

  if (!isMobile) {
    return (
      <div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full grid grid-cols-[1fr_1fr_auto] gap-6 py-2 text-left group transition-colors duration-200 rounded items-center"
        >
          <div className="flex items-center gap-1.5">
            <Compass size={10} className="text-muted-foreground/30 shrink-0" />
            <span className="text-[10px] text-muted-foreground/40 group-hover:text-muted-foreground/70 uppercase tracking-wider transition-opacity duration-200">{t('direction.annualCompass')}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Navigation size={10} className="text-muted-foreground/30 shrink-0" />
            <span className="text-[10px] text-muted-foreground/40 group-hover:text-muted-foreground/70 uppercase tracking-wider transition-opacity duration-200">{t('direction.monthlyDirection')}</span>
          </div>
          <ChevronDown
            size={12}
            className={cn(
              'text-muted-foreground/25 transition-transform duration-200 ease-out shrink-0',
              isOpen && 'rotate-180'
            )}
          />
        </button>

        <div
          className={cn(
            'grid transition-[grid-template-rows] duration-300 ease-out',
            isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
          )}
        >
          <div className="overflow-hidden">
            <div className="grid grid-cols-2 gap-6 pb-2">
              <div>
                {hasCompass ? (
                  <p className="text-xs text-foreground/45 italic leading-relaxed line-clamp-3">{compassText}</p>
                ) : (
                  <p className="text-[11px] text-muted-foreground/25 italic">{t('direction.notSet')}</p>
                )}
              </div>
              <div>
                {hasMonthly ? (
                  <p className="text-xs text-foreground/45 italic leading-relaxed line-clamp-3">{focusText}</p>
                ) : (
                  <p className="text-[11px] text-muted-foreground/25 italic">{t('direction.notSet')}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
