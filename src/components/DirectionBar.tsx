import { useState, useRef, useEffect } from 'react';
import { useAnnualCompass } from '@/hooks/useAnnualCompass';
import { useMonthlyFocus } from '@/hooks/useMonthlyFocus';
import { Compass, Navigation, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

const MONTH_NAMES_CS = [
  'Leden', 'Únor', 'Březen', 'Duben', 'Květen', 'Červen',
  'Červenec', 'Srpen', 'Září', 'Říjen', 'Listopad', 'Prosinec',
];

export function DirectionBar() {
  const { compassText, isLoading: compassLoading } = useAnnualCompass();
  const { focusText, isLoading: monthlyLoading, currentMonth } = useMonthlyFocus();
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(false);

  if (compassLoading || monthlyLoading) return null;

  const monthName = MONTH_NAMES_CS[currentMonth - 1];
  const hasCompass = !!compassText;
  const hasMonthly = !!focusText;

  // Desktop: compact collapsible strip
  if (!isMobile) {
    return (
      <div className="border-b border-border/10">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center gap-6 py-2 text-left group hover:bg-muted/5 transition-colors duration-200 rounded"
        >
          {/* Compass preview */}
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <Compass size={10} className="text-muted-foreground/30 shrink-0" />
            <span className="text-[10px] text-muted-foreground/40 uppercase tracking-wider shrink-0">Kompas</span>
            {hasCompass && (
              <span className="text-xs text-foreground/40 italic truncate ml-1">{compassText}</span>
            )}
          </div>

          {/* Monthly preview */}
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <Navigation size={10} className="text-muted-foreground/30 shrink-0" />
            <span className="text-[10px] text-muted-foreground/40 uppercase tracking-wider shrink-0">{monthName}</span>
            {hasMonthly && (
              <span className="text-xs text-foreground/40 italic truncate ml-1">{focusText}</span>
            )}
          </div>

          <ChevronDown
            size={12}
            className={cn(
              'text-muted-foreground/25 transition-transform duration-300 ease-out shrink-0',
              isOpen && 'rotate-180'
            )}
          />
        </button>

        {/* Expanded content */}
        <div
          className={cn(
            'grid transition-[grid-template-rows] duration-300 ease-out',
            isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
          )}
        >
          <div className="overflow-hidden">
            <div className="grid grid-cols-2 gap-8 py-3">
              <div>
                <div className="flex items-center gap-1.5 mb-1">
                  <Compass size={11} className="text-muted-foreground/35" />
                  <span className="text-[10px] font-medium text-muted-foreground/40 uppercase tracking-wider">
                    Roční kompas
                  </span>
                </div>
                {hasCompass ? (
                  <p className="text-sm text-foreground/50 italic leading-relaxed line-clamp-3">{compassText}</p>
                ) : (
                  <p className="text-xs text-muted-foreground/25 italic">Nastav v Nastavení.</p>
                )}
              </div>
              <div>
                <div className="flex items-center gap-1.5 mb-1">
                  <Navigation size={11} className="text-muted-foreground/35" />
                  <span className="text-[10px] font-medium text-muted-foreground/40 uppercase tracking-wider">
                    {monthName} – směr
                  </span>
                </div>
                {hasMonthly ? (
                  <p className="text-sm text-foreground/50 italic leading-relaxed line-clamp-3">{focusText}</p>
                ) : (
                  <p className="text-xs text-muted-foreground/25 italic">Nastav v Nastavení.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Mobile: collapsible single row
  return (
    <div className="depth-1">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-2 text-left"
      >
        <div className="flex items-center gap-2 text-[10px] font-medium text-muted-foreground/50 uppercase tracking-wider">
          <Compass size={10} className="text-muted-foreground/35" />
          <span>Roční kompas</span>
          <span className="text-muted-foreground/25">·</span>
          <span>Směr měsíce</span>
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
                  Roční kompas
                </span>
              </div>
              {hasCompass ? (
                <p className="text-[13px] text-foreground/50 italic leading-relaxed">{compassText}</p>
              ) : (
                <p className="text-[11px] text-muted-foreground/25 italic">Nastav v Nastavení.</p>
              )}
            </div>
            <div>
              <div className="flex items-center gap-1.5 mb-0.5">
                <Navigation size={10} className="text-muted-foreground/35" />
                <span className="text-[9px] font-medium text-muted-foreground/40 uppercase tracking-wider">
                  {monthName} – směr
                </span>
              </div>
              {hasMonthly ? (
                <p className="text-[13px] text-foreground/50 italic leading-relaxed">{focusText}</p>
              ) : (
                <p className="text-[11px] text-muted-foreground/25 italic">Nastav v Nastavení.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
