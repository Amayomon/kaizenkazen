import { useMemo } from 'react';
import { format } from 'date-fns';
import { cs } from 'date-fns/locale';
import { useSTOA, STOATag } from '@/hooks/useSTOA';
import { getTodayDateString } from '@/lib/dates';

const TAG_LABELS: Record<STOATag, string> = {
  thought: 'myšlenka',
  quote: 'citát',
  question: 'otázka',
};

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

  // Hide entirely if STOA is empty — no placeholder.
  if (isLoading || !entry) return null;

  const author = (entry as any).author as string | null;
  const tag = entry.tag as STOATag | null;
  const showAuthor = tag === 'quote' && !!author;
  const dateStr = format(new Date(entry.created_at), 'd. MMMM yyyy', { locale: cs });

  return (
    <section
      aria-label="Zápis ze STOA"
      className="mx-auto w-full max-w-2xl rounded-md bg-card border border-border/30 px-5 py-4 md:px-6 md:py-5 transition-colors hover:bg-card/80"
      style={{ borderLeft: '3px solid #0F6E56' }}
    >
      <p className="text-[10px] tracking-[0.2em] text-muted-foreground/50 font-light uppercase mb-2">
        Zápis ze STOA
      </p>

      <p
        className="text-foreground/85 leading-relaxed italic"
        style={{ fontFamily: '"Instrument Serif", "Cormorant Garamond", Georgia, serif', fontSize: '1.05rem' }}
      >
        {entry.content}
      </p>

      <div className="flex items-center justify-between gap-3 mt-3">
        <div className="text-[11px] text-muted-foreground/55 italic min-w-0 truncate">
          {showAuthor ? `— ${author}, ${dateStr}` : dateStr}
        </div>
        {tag && (
          <span className="shrink-0 inline-flex items-center rounded-full bg-muted/40 px-2 py-0.5 text-[10px] text-muted-foreground/70 lowercase tracking-wide">
            {TAG_LABELS[tag]}
          </span>
        )}
      </div>
    </section>
  );
}
