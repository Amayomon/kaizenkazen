import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/i18n/LanguageContext';
import { useSaveBreathSession } from '@/hooks/useBreathSessions';
import { BREATH_QUOTE_COUNT, getTechnique, readBreathPrefs, type BreathStepKind, type BreathTechniqueId } from '@/lib/breathing';
import type { TranslationKey } from '@/i18n/translations';

const TONES: Partial<Record<BreathStepKind, number>> = { in: 528, in2: 594, out: 396 };
const START_SCALE = 0.55;
// Kratší cvičení se do přehledu nepočítá.
const MIN_SAVED_SECONDS = 20;

interface BreathSessionProps {
  technique: BreathTechniqueId;
  minutes: number;
  onClose: () => void;
}

export function BreathSession({ technique, minutes, onClose }: BreathSessionProps) {
  const { t } = useLanguage();
  const save = useSaveBreathSession();
  const tech = getTechnique(technique);
  const total = minutes * 60;

  const [runId, setRunId] = useState(0);
  const [stepIdx, setStepIdx] = useState(-1);
  const [left, setLeft] = useState(total);
  const [done, setDone] = useState(false);
  const [usedSeconds, setUsedSeconds] = useState(0);
  const [quoteIdx, setQuoteIdx] = useState(() => Math.floor(Math.random() * BREATH_QUOTE_COUNT));
  const leftRef = useRef(total);
  const audioRef = useRef<AudioContext | null>(null);
  const prefs = useMemo(readBreathPrefs, []);

  const cue = useCallback((kind: BreathStepKind) => {
    if (prefs.vibration && 'vibrate' in navigator) navigator.vibrate?.(kind === 'hold' ? 15 : 40);
    const freq = TONES[kind];
    if (!prefs.sound || !freq) return;
    try {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      const ctx = audioRef.current ?? (audioRef.current = new Ctx());
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.05, now + 0.08);
      gain.gain.linearRampToValueAtTime(0, now + 0.6);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.65);
    } catch { /* zvuk je jen doplněk */ }
  }, [prefs]);

  const finish = useCallback(() => {
    const used = total - leftRef.current;
    setUsedSeconds(used);
    if (used >= MIN_SAVED_SECONDS) save.mutate({ technique, durationSeconds: used });
    setDone(true);
  }, [total, technique, save]);

  // Rytmus dechu
  useEffect(() => {
    if (done) return;
    let timer: ReturnType<typeof setTimeout>;
    // Krátká pauza, aby se kruh nejdřív vykreslil malý a pak začal nádech.
    const run = (i: number) => {
      const idx = i % tech.steps.length;
      setStepIdx(idx);
      cue(tech.steps[idx].kind);
      timer = setTimeout(() => run(idx + 1), tech.steps[idx].seconds * 1000);
    };
    timer = setTimeout(() => run(0), 600);
    return () => clearTimeout(timer);
  }, [done, runId, tech, cue]);

  // Odpočet
  useEffect(() => {
    if (done) return;
    const iv = setInterval(() => {
      leftRef.current = Math.max(0, leftRef.current - 1);
      setLeft(leftRef.current);
      if (leftRef.current === 0) finish();
    }, 1000);
    return () => clearInterval(iv);
  }, [done, runId, finish]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => () => { audioRef.current?.close().catch(() => {}); }, []);

  const again = () => {
    leftRef.current = total;
    setLeft(total);
    setStepIdx(-1);
    setDone(false);
    setQuoteIdx((q) => (q + 1) % BREATH_QUOTE_COUNT);
    setRunId((r) => r + 1);
  };

  const step = stepIdx >= 0 ? tech.steps[stepIdx] : null;
  const scale = step ? step.scale : START_SCALE;
  const time = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  const q = quoteIdx + 1;

  // Portál do <body>, aby overlay zakryl i horní lištu (rodiče s transformací by ho jinak uzavřeli).
  return createPortal(
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background fade-in" role="dialog" aria-modal="true" aria-label={t('breath.title')}>
      <div className="absolute left-5 top-5 md:left-9 md:top-7">
        <p className="text-[15px] font-bold">{t(`breath.tech.${technique}.name` as TranslationKey)}</p>
        {!done && (
          <p className="text-sm text-foreground/60 tabular-nums">
            {tech.pattern} · {t('breath.left', { time })}
          </p>
        )}
      </div>
      <button
        onClick={onClose}
        aria-label={t('breath.close')}
        className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-xl text-foreground/70 hover:bg-muted/20 hover:text-foreground md:right-7 md:top-6"
      >
        <X size={20} />
      </button>

      {!done ? (
        <div className="flex flex-col items-center gap-12 md:gap-14">
          <div className="relative flex items-center justify-center" style={{ width: 'min(72vmin, 440px)', height: 'min(72vmin, 440px)' }}>
            <div className="absolute inset-0 rounded-full border border-primary/15" />
            <div
              className="h-full w-full rounded-full ease-in-out motion-reduce:transition-none"
              style={{
                background: 'radial-gradient(circle at 50% 45%, #CFE0D7 0%, #A9C7B8 70%, #8DB3A1 100%)',
                transform: `scale(${scale})`,
                transitionProperty: 'transform',
                transitionDuration: `${step ? step.seconds : 0.6}s`,
              }}
            />
            <p aria-live="polite" className="absolute text-2xl tracking-wide text-foreground md:text-3xl">
              {step ? t(`breath.step.${step.kind}` as TranslationKey) : ''}
            </p>
          </div>
          <Button variant="link" onClick={finish} className="h-11 text-[15px] font-normal text-foreground/70">
            {t('breath.end')}
          </Button>
        </div>
      ) : (
        <div className="flex max-w-xl flex-col items-center gap-6 px-6 text-center fade-in">
          <p className="text-xs uppercase tracking-[0.2em] text-foreground/60">
            {t('breath.done', { n: Math.max(1, Math.round(usedSeconds / 60)) })}
          </p>
          <p
            className="text-2xl italic leading-snug text-foreground/90 md:text-[30px]"
            style={{ fontFamily: '"Instrument Serif", "Cormorant Garamond", Georgia, serif' }}
          >
            {t(`breath.quote${q}` as TranslationKey)}
          </p>
          <p className="text-sm italic text-foreground/60">— {t(`breath.quote${q}Author` as TranslationKey)}</p>
          <div className="mt-2 flex gap-3">
            <Button variant="outline" onClick={again} className="h-11 px-5 font-bold">{t('breath.again')}</Button>
            <Button onClick={onClose} className="h-11 px-6 font-bold">{t('breath.back')}</Button>
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
}
