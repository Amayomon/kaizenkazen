import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { getTodayDateString } from '@/lib/dates';
import { DEFAULT_PHASE_TIMES } from '@/lib/dayPhase';
import { usePhaseTimes } from './useDayPhase';

export interface ReflectionInput {
  went_well: string;
  went_badly: string;
  neglected: string;
}

// Po půlnoci (do začátku rána) patří večerní zkouška ještě ke včerejšku.
export function getReflectionDate(morningStart: number = DEFAULT_PHASE_TIMES.morning): string {
  const now = new Date();
  if (now.getHours() * 60 + now.getMinutes() < morningStart) {
    const d = new Date(now);
    d.setDate(d.getDate() - 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  return getTodayDateString();
}

export function useDailyReflection() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { times } = usePhaseTimes();
  const date = getReflectionDate(times.morning);
  const key = ['daily-reflection', user?.id, date];

  const query = useQuery({
    queryKey: key,
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from('daily_reflections')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', date)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
    retry: false,
  });

  const save = useMutation({
    mutationFn: async (input: ReflectionInput) => {
      if (!user) throw new Error('Not authenticated');
      const clean = (v: string) => (v.trim() ? v.trim() : null);
      const { error } = await supabase.from('daily_reflections').upsert(
        {
          user_id: user.id,
          date,
          went_well: clean(input.went_well),
          went_badly: clean(input.went_badly),
          neglected: clean(input.neglected),
        },
        { onConflict: 'user_id,date' },
      );
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  return { reflection: query.data, isLoading: query.isLoading, save };
}
