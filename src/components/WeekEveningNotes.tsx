import { useQuery } from '@tanstack/react-query';
import { addDays, format, parseISO } from 'date-fns';
import { Moon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { formatLocaleDate } from '@/lib/dates';
import { useLanguage } from '@/i18n/LanguageContext';

interface WeekEveningNotesProps {
  weekStart: string; // yyyy-MM-dd (pondělí)
}

export function WeekEveningNotes({ weekStart }: WeekEveningNotesProps) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const weekEnd = format(addDays(parseISO(weekStart), 6), 'yyyy-MM-dd');

  const { data: notes = [], isLoading } = useQuery({
    queryKey: ['week-evening-notes', user?.id, weekStart],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('daily_reflections')
        .select('date, went_well, went_badly, neglected')
        .eq('user_id', user.id)
        .gte('date', weekStart)
        .lte('date', weekEnd)
        .order('date', { ascending: true });
      if (error) throw error;
      return (data ?? []).filter((n) => n.went_well || n.went_badly || n.neglected);
    },
    enabled: !!user,
    retry: false,
  });

  if (isLoading) return null;

  const rows: { key: 'went_well' | 'went_badly' | 'neglected'; label: string }[] = [
    { key: 'went_well', label: t('weekNotes.well') },
    { key: 'went_badly', label: t('weekNotes.badly') },
    { key: 'neglected', label: t('weekNotes.neglected') },
  ];

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-medium flex items-center gap-2">
          <Moon size={16} className="text-muted-foreground" />
          {t('weekNotes.title')}
        </CardTitle>
        <p className="text-xs text-muted-foreground mt-1">{t('weekNotes.desc')}</p>
      </CardHeader>
      <CardContent>
        {notes.length === 0 ? (
          <p className="text-sm text-muted-foreground/70 font-light">{t('weekNotes.empty')}</p>
        ) : (
          <div className="divide-y divide-border/40">
            {notes.map((n) => (
              <div key={n.date} className="py-2.5 first:pt-0 last:pb-0">
                <div className="text-xs font-medium text-muted-foreground mb-1 capitalize">
                  {formatLocaleDate(n.date, { weekday: 'long', day: 'numeric', month: 'numeric' })}
                </div>
                <dl className="space-y-0.5 text-sm">
                  {rows.map((r) =>
                    n[r.key] ? (
                      <div key={r.key} className="flex gap-2">
                        <dt className="shrink-0 w-20 text-muted-foreground/70">{r.label}</dt>
                        <dd className="text-foreground min-w-0 break-words">{n[r.key]}</dd>
                      </div>
                    ) : null,
                  )}
                </dl>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
