import { useState } from 'react';
import { Wind } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useLanguage } from '@/i18n/LanguageContext';
import { useBreathDays } from '@/hooks/useBreathSessions';
import { BreathSession } from '@/components/BreathSession';
import { BREATH_DURATIONS, BREATH_TECHNIQUES, readBreathPrefs, writeBreathPrefs, type BreathPrefs, type BreathTechniqueId } from '@/lib/breathing';
import { dateToString, getLast30Days } from '@/lib/dates';
import type { TranslationKey } from '@/i18n/translations';

const LAST_KEY = 'kaizen.breathLast';

function readLast(): { technique: BreathTechniqueId; minutes: number } {
  try {
    const raw = localStorage.getItem(LAST_KEY);
    if (raw) return { technique: 'box', minutes: 3, ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return { technique: 'box', minutes: 3 };
}

export default function Breath() {
  const { t } = useLanguage();
  const [{ technique, minutes }, setChoice] = useState(readLast);
  const [prefs, setPrefs] = useState<BreathPrefs>(readBreathPrefs);
  const [running, setRunning] = useState(false);
  const { data: breathDays } = useBreathDays();

  const choose = (next: Partial<{ technique: BreathTechniqueId; minutes: number }>) => {
    setChoice((prev) => {
      const value = { ...prev, ...next };
      try { localStorage.setItem(LAST_KEY, JSON.stringify(value)); } catch { /* ignore */ }
      return value;
    });
  };

  const togglePref = (key: keyof BreathPrefs, value: boolean) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: value };
      writeBreathPrefs(next);
      return next;
    });
  };

  const days = getLast30Days().map((d) => dateToString(d));
  const doneCount = days.filter((d) => breathDays?.has(d)).length;
  const techName = (id: BreathTechniqueId) => t(`breath.tech.${id}.name` as TranslationKey);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="py-4 md:py-6">
        <p className="px-4 text-center text-xs italic leading-relaxed text-muted-foreground/50 md:text-[11px]">
          {t('breath.quote1')} — Marcus Aurelius
        </p>
      </div>

      <section className="space-y-6 rounded-2xl border border-border/60 bg-card p-5 md:p-7">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="space-y-1.5">
            <h1 className="flex items-center gap-2.5 text-xl font-bold md:text-[22px]">
              <Wind size={20} strokeWidth={1.75} />
              {t('breath.title')}
            </h1>
            <p className="text-[15px] text-foreground/70">{t('breath.subtitle')}</p>
          </div>
          <div className="space-y-2 md:text-right">
            <p className="text-xs text-foreground/60">{t('breath.last30')}</p>
            <div className="flex flex-wrap gap-1" role="img" aria-label={t('breath.last30Aria', { n: doneCount })}>
              {days.map((d) => (
                <span
                  key={d}
                  className={cn('h-2.5 w-2.5 rounded-full md:h-3.5 md:w-3.5', breathDays?.has(d) ? 'bg-[#8DB3A1]' : 'bg-muted/30')}
                />
              ))}
            </div>
          </div>
        </div>

        <div role="radiogroup" aria-label={t('breath.technique')} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {BREATH_TECHNIQUES.map((tech) => {
            const selected = tech.id === technique;
            return (
              <button
                key={tech.id}
                role="radio"
                aria-checked={selected}
                onClick={() => choose({ technique: tech.id })}
                className={cn(
                  'flex flex-col gap-1.5 rounded-xl border bg-card p-4 text-left transition-colors',
                  selected ? 'border-2 border-primary bg-primary/[0.04] p-[15px]' : 'border-border/60 hover:border-border',
                )}
              >
                <span className="text-base font-bold">{techName(tech.id)}</span>
                <span className="text-[13px] tabular-nums text-primary">{tech.pattern}</span>
                <span className="text-[13px] leading-snug text-foreground/70">
                  {t(`breath.tech.${tech.id}.desc` as TranslationKey)}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="flex flex-wrap items-center gap-3.5">
            <span className="text-sm text-foreground/70">{t('breath.duration')}</span>
            <div role="radiogroup" aria-label={t('breath.duration')} className="inline-flex gap-0.5 rounded-xl bg-muted/20 p-[3px]">
              {BREATH_DURATIONS.map((m) => (
                <button
                  key={m}
                  role="radio"
                  aria-checked={m === minutes}
                  onClick={() => choose({ minutes: m })}
                  className={cn(
                    'h-10 rounded-lg border px-4 text-[15px] transition-colors',
                    m === minutes
                      ? 'border-border/60 bg-card font-bold text-foreground shadow-sm'
                      : 'border-transparent text-foreground/70 hover:text-foreground',
                  )}
                >
                  {t('breath.minutes', { n: m })}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-5">
            <label className="flex items-center gap-2.5 text-[15px]">
              <Checkbox checked={prefs.sound} onCheckedChange={(v) => togglePref('sound', v === true)} />
              {t('breath.sound')}
            </label>
            <label className="flex items-center gap-2.5 text-[15px]">
              <Checkbox checked={prefs.vibration} onCheckedChange={(v) => togglePref('vibration', v === true)} />
              {t('breath.vibration')}
            </label>
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={() => setRunning(true)} className="h-12 rounded-full px-7 text-base font-bold">
            {t('breath.start')} · {techName(technique)} · {t('breath.minutes', { n: minutes })}
          </Button>
        </div>
      </section>

      {running && <BreathSession technique={technique} minutes={minutes} onClose={() => setRunning(false)} />}
    </div>
  );
}
