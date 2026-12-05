import { useState } from 'react';
import { useAnnualCompass } from '@/hooks/useAnnualCompass';
import { useMonthlyFocus } from '@/hooks/useMonthlyFocus';
import { Compass, Navigation, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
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

  return (
    <div className="depth-1">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-2 text-left"
      >
        <div className="flex items-center gap-2 text-[10px] font-medium text-muted-foreground/50 uppercase tracking-wider">
          <Compass size={10} className="text-muted-foreground/35" />
          <span>{t('direction.annualCompass')}</span>
          <span className="text-muted-foreground/25">·</span>
          <span>{t('direction.monthlyDirection')}</span>
        </div>
        <ChevronDown
          size={12}
          className={cn(
            'text-muted-foreground/35 transition-transform duration-200',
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
          <div className="space-y-2.5 pb-2">
            <div>
              <div className="flex items-center gap-1.5 mb-0.5">
                <Compass size={10} className="text-muted-foreground/35" />
                <span className="text-[9px] font-medium text-muted-foreground/40 uppercase tracking-wider">
                  {t('direction.annualCompass')}
                </span>
              </div>
              {hasCompass ? (
                <p className="text-[13px] text-foreground/50 italic leading-relaxed">{compassText}</p>
              ) : (
                <p className="text-[11px] text-muted-foreground/25 italic">{t('direction.notSet')}</p>
              )}
            </div>
            <div>
              <div className="flex items-center gap-1.5 mb-0.5">
                <Navigation size={10} className="text-muted-foreground/35" />
                <span className="text-[9px] font-medium text-muted-foreground/40 uppercase tracking-wider">
                  {monthName} – {t('direction.monthSuffix')}
                </span>
              </div>
              {hasMonthly ? (
                <p className="text-[13px] text-foreground/50 italic leading-relaxed">{focusText}</p>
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
