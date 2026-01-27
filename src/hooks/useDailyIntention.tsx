import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { getTodayDateString } from '@/lib/dates';

interface DailyIntention {
  id: string;
  user_id: string;
  date: string;
  intention: string;
  created_at: string;
  updated_at: string;
}

export function useDailyIntention() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const today = getTodayDateString();

  const intentionQuery = useQuery({
    queryKey: ['daily-intention', user?.id, today],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from('daily_intentions')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', today)
        .maybeSingle();

      if (error) throw error;
      return data as DailyIntention | null;
    },
    enabled: !!user,
  });

  const saveIntention = useMutation({
    mutationFn: async (intention: string) => {
      if (!user) throw new Error('Not authenticated');

      const trimmed = intention.trim();
      
      // If empty, delete the intention
      if (!trimmed) {
        const { error } = await supabase
          .from('daily_intentions')
          .delete()
          .eq('user_id', user.id)
          .eq('date', today);
        if (error) throw error;
        return null;
      }

      // Upsert the intention
      const { data, error } = await supabase
        .from('daily_intentions')
        .upsert(
          {
            user_id: user.id,
            date: today,
            intention: trimmed,
          },
          { onConflict: 'user_id,date' }
        )
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['daily-intention', user?.id, today] });
    },
  });

  return {
    intention: intentionQuery.data?.intention || '',
    isLoading: intentionQuery.isLoading,
    saveIntention,
  };
}
