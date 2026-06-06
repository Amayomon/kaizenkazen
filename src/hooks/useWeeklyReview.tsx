import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';
import { getWeekStartString } from '@/lib/dates';
import { tt } from '@/i18n/runtime';

export interface WeeklyReview {
  id: string;
  user_id: string;
  week_start: string;
  what_worked: string | null;
  what_didnt_work: string | null;
  what_to_change: string | null;
  outside_view: string | null;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
}

export function useWeeklyReview(weekStart?: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const currentWeekStart = weekStart || getWeekStartString();

  const reviewQuery = useQuery({
    queryKey: ['weekly_review', user?.id, currentWeekStart],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('weekly_reviews')
        .select('*')
        .eq('week_start', currentWeekStart)
        .maybeSingle();
      
      if (error) throw error;
      return data as WeeklyReview | null;
    },
    enabled: !!user,
  });

  const upsertReview = useMutation({
    mutationFn: async (updates: {
      what_worked?: string;
      what_didnt_work?: string;
      what_to_change?: string;
      outside_view?: string;
      is_completed?: boolean;
    }) => {
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('weekly_reviews')
        .upsert({
          user_id: user.id,
          week_start: currentWeekStart,
          ...updates,
        }, {
          onConflict: 'user_id,week_start',
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weekly_review'] });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const completeReview = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('weekly_reviews')
        .upsert({
          user_id: user.id,
          week_start: currentWeekStart,
          is_completed: true,
        }, {
          onConflict: 'user_id,week_start',
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weekly_review'] });
      toast.success(tt('week.completed'));
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return {
    review: reviewQuery.data,
    isLoading: reviewQuery.isLoading,
    upsertReview,
    completeReview,
    isCompleted: reviewQuery.data?.is_completed ?? false,
  };
}
