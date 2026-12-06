import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { dateToString, getLast30Days, getTodayDateString } from '@/lib/dates';
import type { BreathTechniqueId } from '@/lib/breathing';

const KEY = 'breath_sessions';

/** Dny (yyyy-MM-dd) za posledních 30 dní, kdy proběhlo dechové cvičení. */
export function useBreathDays() {
  const { user } = useAuth();
  return useQuery({
    queryKey: [KEY, 'days', user?.id],
    enabled: !!user,
    retry: false,
    queryFn: async (): Promise<Set<string>> => {
      if (!user) return new Set();
      const from = dateToString(getLast30Days()[0]);
      const { data, error } = await supabase
        .from('breath_sessions')
        .select('date')
        .eq('user_id', user.id)
        .gte('date', from);
      // Chybějící tabulka → prázdný přehled, cvičení funguje dál.
      if (error || !data) return new Set();
      return new Set(data.map((r) => r.date));
    },
  });
}

export function useSaveBreathSession() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ technique, durationSeconds }: { technique: BreathTechniqueId; durationSeconds: number }) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase.from('breath_sessions').insert({
        user_id: user.id,
        date: getTodayDateString(),
        technique,
        duration_seconds: Math.round(durationSeconds),
      });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [KEY] }),
  });
}
