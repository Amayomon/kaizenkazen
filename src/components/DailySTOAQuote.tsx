import { useMemo } from 'react';
import { format } from 'date-fns';
import { cs } from 'date-fns/locale';
import { useSTOA } from '@/hooks/useSTOA';
import { getTodayDateString } from '@/lib/dates';

// Deterministic pseudo-random based on date string so the quote stays
// stable for the whole day but changes daily.
function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function DailySTOAQuote() {
  const { entries, isLoading } = useSTOA();
  const today = getTodayDateString();

  const entry = useMemo(() => {
    if (!entries || entries.length === 0) return null;
    const idx = hashString(today) % entries.length;
    return entries[idx];
  }, [entries, today]);

  if (isLoading || !entry) return null;

  const author = (entry as any).author as string | null;
  const dateStr = format(new Date(entry.created_at), 'd. MMMM yyyy', { locale: cs });

  return (
    <section
      aria-label="Zápis ze STOA"
      className="rounded-lg border border-border/20 bg-muted/[0.04] px-5 py-4 md:px-6 md:py-5"
    >
      <p className="text-[10px] tracking-[0.18em] text-muted-foreground/45 font-light uppercase mb-2">
        Zápis ze STOA
      </p>
      <p
        className="text-foreground/85 leading-relaxed italic"
        style={{ fontFamily: '"Instrument Serif", "Cormorant Garamond", Georgia, serif', fontSize: '1.15rem' }}
      >
        {entry.content}
      </p>
      {(author || dateStr) && (
        <p className="text-xs text-muted-foreground/50 italic mt-2">
          {author ? `— ${author}` : '—'}{author && dateStr ? `, ${dateStr}` : dateStr ? ` ${dateStr}` : ''}
        </p>
      )}
    </section>
  );
}
