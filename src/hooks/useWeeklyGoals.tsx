import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';
import { getWeekStartString } from '@/lib/dates';
import { tt } from '@/i18n/runtime';

export interface WeeklyGoal {
  id: string;
  user_id: string;
  name: string;
  week_start: string;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
}

const MAX_WEEKLY_GOALS_PER_WEEK = 7;

export function useWeeklyGoals(weekStart?: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const currentWeekStart = weekStart || getWeekStartString();

  const goalsQuery = useQuery({
    queryKey: ['weekly_goals', user?.id, currentWeekStart],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('weekly_goals')
        .select('*')
        .eq('week_start', currentWeekStart)
        .eq('is_cancelled', false)
        .order('created_at', { ascending: true });
      
      if (error) throw error;
      return data as WeeklyGoal[];
    },
    enabled: !!user,
  });

  const createGoal = useMutation({
    mutationFn: async ({ name }: { name: string }) => {
      if (!user) throw new Error('Not authenticated');
      
      const currentGoals = goalsQuery.data || [];
      if (currentGoals.length >= MAX_WEEKLY_GOALS_PER_WEEK) {
        throw new Error(`Maximum ${MAX_WEEKLY_GOALS_PER_WEEK} weekly goals per week allowed`);
      }

      const { data, error } = await supabase
        .from('weekly_goals')
        .insert({
          user_id: user.id,
          name,
          week_start: currentWeekStart,
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weekly_goals'] });
      toast.success(tt('weekly.created'));
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const updateGoal = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<WeeklyGoal> & { id: string }) => {
      const { data, error } = await supabase
        .from('weekly_goals')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weekly_goals'] });
    },
  });

  const toggleCompleted = useMutation({
    mutationFn: async (id: string) => {
      const goal = goalsQuery.data?.find(g => g.id === id);
      if (!goal) throw new Error('Goal not found');

      const { data, error } = await supabase
        .from('weekly_goals')
        .update({ is_completed: !goal.is_completed })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weekly_goals'] });
    },
  });

  const deleteGoal = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('weekly_goals')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weekly_goals'] });
      toast.success(tt('weekly.deleted'));
    },
  });

  return {
    goals: goalsQuery.data || [],
    isLoading: goalsQuery.isLoading,
    createGoal,
    updateGoal,
    toggleCompleted,
    deleteGoal,
    canAddGoal: (goalsQuery.data?.length || 0) < MAX_WEEKLY_GOALS_PER_WEEK,
    maxGoals: MAX_WEEKLY_GOALS_PER_WEEK,
  };
}
