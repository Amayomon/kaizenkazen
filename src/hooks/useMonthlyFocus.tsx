import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface MonthlyFocus {
  id: string;
  user_id: string;
  year: number;
  month: number;
  focus_text: string;
  created_at: string;
  updated_at: string;
}

export function useMonthlyFocus() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1; // 1-indexed

  const focusQuery = useQuery({
    queryKey: ['monthly-focus', user?.id, currentYear, currentMonth],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from('monthly_focus')
        .select('*')
        .eq('user_id', user.id)
        .eq('year', currentYear)
        .eq('month', currentMonth)
        .maybeSingle();

      if (error) throw error;
      return data as MonthlyFocus | null;
    },
    enabled: !!user,
  });

  const saveFocus = useMutation({
    mutationFn: async (focusText: string) => {
      if (!user) throw new Error('Not authenticated');

      const trimmed = focusText.trim();

      if (!trimmed) {
        const { error } = await supabase
          .from('monthly_focus')
          .delete()
          .eq('user_id', user.id)
          .eq('year', currentYear)
          .eq('month', currentMonth);
        if (error) throw error;
        return null;
      }

      const { data, error } = await supabase
        .from('monthly_focus')
        .upsert(
          {
            user_id: user.id,
            year: currentYear,
            month: currentMonth,
            focus_text: trimmed,
          },
          { onConflict: 'user_id,year,month' }
        )
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['monthly-focus', user?.id, currentYear, currentMonth] });
    },
  });

  return {
    focusText: focusQuery.data?.focus_text || '',
    isLoading: focusQuery.isLoading,
    saveFocus,
    currentMonth,
    currentYear,
  };
}
