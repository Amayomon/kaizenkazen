import { useEffect, useState } from 'react';
import { Sunrise, Sun, Moon, type LucideIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { usePhaseTimes } from '@/hooks/useDayPhase';
import { useLanguage } from '@/i18n/LanguageContext';
import {
  DEFAULT_PHASE_TIMES,
  isValidPhaseTimes,
  parseTime,
  toTimeInput,
  type PhaseTimes,
} from '@/lib/dayPhase';
import type { TranslationKey } from '@/i18n/translations';

const FIELDS: { key: keyof PhaseTimes; icon: LucideIcon; label: TranslationKey }[] = [
  { key: 'morning', icon: Sunrise, label: 'settings.phases.morning' },
  { key: 'day', icon: Sun, label: 'settings.phases.day' },
  { key: 'evening', icon: Moon, label: 'settings.phases.evening' },
];

const pct = (minutes: number) => `${(minutes / 1440) * 100}%`;

export function PhaseTimesSettings() {
  const { t } = useLanguage();
  const { times, isLoading, save } = usePhaseTimes();
  const [draft, setDraft] = useState<PhaseTimes>(times);

  useEffect(() => {
    if (!isLoading) setDraft(times);
  }, [times, isLoading]);

  const valid = isValidPhaseTimes(draft);
  const dirty =
    draft.morning !== times.morning || draft.day !== times.day || draft.evening !== times.evening;

  const handleSave = () => {
    save.mutate(draft, {
      onSuccess: () => toast.success(t('settings.phases.saved')),
      onError: () => toast.error(t('settings.phases.saveError')),
    });
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">{t('settings.phases.title')}</CardTitle>
        <CardDescription>{t('settings.phases.desc')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="divide-y divide-border/60">
          {FIELDS.map(({ key, icon: Icon, label }) => (
            <div key={key} className="flex items-center justify-between gap-4 py-2.5">
              <label htmlFor={`phase-${key}`} className="flex items-center gap-2.5 font-medium">
                <Icon size={16} strokeWidth={1.75} />
                {t(label)}
              </label>
              <Input
                id={`phase-${key}`}
                type="time"
                step={300}
                value={toTimeInput(draft[key])}
                onChange={(e) => {
                  const v = parseTime(e.target.value);
                  if (v !== null) setDraft((d) => ({ ...d, [key]: v }));
                }}
                className="w-32 tabular-nums"
              />
            </div>
          ))}
        </div>

        {/* 24 h proužek: večer je tmavé pozadí, ráno a den se kreslí přes něj */}
        <div className="space-y-1.5" aria-hidden>
          <div className="relative h-8 overflow-hidden rounded-md bg-[#2F3A36] text-xs">
            {valid && (
              <>
                <div
                  className="absolute inset-y-0 flex items-center justify-center bg-[#CFE0D7] text-foreground"
                  style={{ left: pct(draft.morning), width: pct(draft.day - draft.morning) }}
                >
                  {t('phase.morning')}
                </div>
                <div
                  className="absolute inset-y-0 flex items-center justify-center bg-[#8DB3A1] text-foreground"
                  style={{ left: pct(draft.day), width: pct(draft.evening - draft.day) }}
                >
                  {t('phase.day')}
                </div>
              </>
            )}
            <span className="absolute inset-y-0 right-3 flex items-center text-white">{t('phase.evening')}</span>
          </div>
          <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
            <span>0:00</span><span>6:00</span><span>12:00</span><span>18:00</span><span>24:00</span>
          </div>
        </div>

        {!valid && (
          <p role="alert" className="text-sm text-destructive">{t('settings.phases.invalid')}</p>
        )}
        <p className="text-sm text-muted-foreground">{t('settings.phases.note')}</p>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button variant="link" className="h-auto px-0 text-muted-foreground" onClick={() => setDraft(DEFAULT_PHASE_TIMES)}>
            {t('settings.phases.reset')}
          </Button>
          <Button onClick={handleSave} disabled={!valid || !dirty || save.isPending}>
            {t('common.save')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
