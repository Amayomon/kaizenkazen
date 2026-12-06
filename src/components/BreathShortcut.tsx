import { useState } from 'react';
import { Wind } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';
import { BreathSession } from '@/components/BreathSession';
import type { BreathTechniqueId } from '@/lib/breathing';
import type { TranslationKey } from '@/i18n/translations';

interface BreathShortcutProps {
  technique: BreathTechniqueId;
  minutes?: number;
  label?: TranslationKey;
  className?: string;
}

/** Malé tlačítko na stránce Dnes, které rovnou spustí dechové cvičení. */
export function BreathShortcut({ technique, minutes = 3, label = 'breath.shortcut', className }: BreathShortcutProps) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          'inline-flex h-10 items-center gap-2 rounded-full border border-primary/25 bg-primary/[0.04] px-4 text-sm font-bold text-primary transition-colors hover:bg-primary/[0.08]',
          className,
        )}
      >
        <Wind size={15} strokeWidth={1.75} />
        {t(label)}
        <span className="font-normal text-primary/80">
          {t(`breath.tech.${technique}.name` as TranslationKey)} · {t('breath.minutes', { n: minutes })}
        </span>
      </button>
      {open && <BreathSession technique={technique} minutes={minutes} onClose={() => setOpen(false)} />}
    </>
  );
}
