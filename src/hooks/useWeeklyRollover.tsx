import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { getWeekStartString } from '@/lib/dates';
import { subWeeks } from 'date-fns';

export interface UnfinishedGoal {
  id: string;
  name: string;
  rollover_count: number;
  week_start: string;
}

export function useWeeklyRollover() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const currentWeekStart = getWeekStartString();
  const previousWeekStart = getWeekStartString(subWeeks(new Date(), 1));

  // Fetch unfinished goals from previous week (not completed, not cancelled)
  const unfinishedQuery = useQuery({
    queryKey: ['weekly_rollover', user?.id, previousWeekStart],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('weekly_goals')
        .select('*')
        .eq('week_start', previousWeekStart)
        .eq('is_completed', false)
        .eq('is_cancelled', false);

      if (error) throw error;
      return (data || []) as UnfinishedGoal[];
    },
    enabled: !!user,
  });

  // Check if current week already has goals (meaning rollover was already done)
  const currentWeekQuery = useQuery({
    queryKey: ['weekly_goals_exists', user?.id, currentWeekStart],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('weekly_goals')
        .select('*', { count: 'exact', head: true })
        .eq('week_start', currentWeekStart);

      if (error) throw error;
      return (count || 0) > 0;
    },
    enabled: !!user,
  });

  const needsRollover = !currentWeekQuery.data && (unfinishedQuery.data?.length || 0) > 0;

  // Roll over a single goal to the new week
  const rolloverGoal = useMutation({
    mutationFn: async (goal: UnfinishedGoal) => {
      if (!user) throw new Error('Not authenticated');

      // Mark old goal as completed (resolved via rollover)
      await supabase
        .from('weekly_goals')
        .update({ is_completed: true })
        .eq('id', goal.id);

      // Create new goal in current week with incremented rollover count
      const { error } = await supabase
        .from('weekly_goals')
        .insert({
          user_id: user.id,
          name: goal.name,
          week_start: currentWeekStart,
          rollover_count: goal.rollover_count + 1,
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weekly_rollover'] });
      queryClient.invalidateQueries({ queryKey: ['weekly_goals'] });
      queryClient.invalidateQueries({ queryKey: ['weekly_goals_exists'] });
    },
  });

  // Cancel a goal (archive, not delete)
  const cancelGoal = useMutation({
    mutationFn: async (goalId: string) => {
      const { error } = await supabase
        .from('weekly_goals')
        .update({ is_cancelled: true })
        .eq('id', goalId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weekly_rollover'] });
      queryClient.invalidateQueries({ queryKey: ['weekly_goals'] });
      queryClient.invalidateQueries({ queryKey: ['weekly_goals_exists'] });
    },
  });

  // Move goal text to monthly focus
  const moveToMonthlyFocus = useMutation({
    mutationFn: async (goal: UnfinishedGoal) => {
      if (!user) throw new Error('Not authenticated');
      const now = new Date();

      // Upsert monthly focus with appended text
      const { data: existing } = await supabase
        .from('monthly_focus')
        .select('*')
        .eq('user_id', user.id)
        .eq('year', now.getFullYear())
        .eq('month', now.getMonth() + 1)
        .maybeSingle();

      const newText = existing?.focus_text
        ? `${existing.focus_text}\n${goal.name}`
        : goal.name;

      await supabase
        .from('monthly_focus')
        .upsert({
          user_id: user.id,
          year: now.getFullYear(),
          month: now.getMonth() + 1,
          focus_text: newText,
        }, { onConflict: 'user_id,year,month' });

      // Cancel original goal
      await supabase
        .from('weekly_goals')
        .update({ is_cancelled: true })
        .eq('id', goal.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weekly_rollover'] });
      queryClient.invalidateQueries({ queryKey: ['weekly_goals'] });
      queryClient.invalidateQueries({ queryKey: ['monthly-focus'] });
    },
  });

  // Close the week: mark all remaining unfinished as cancelled
  const closeWeek = useMutation({
    mutationFn: async () => {
      const remaining = unfinishedQuery.data || [];

      // This handles any stragglers - mark them completed to clear the panel
      for (const goal of remaining) {
        await supabase
          .from('weekly_goals')
          .update({ is_completed: true })
          .eq('id', goal.id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weekly_rollover'] });
      queryClient.invalidateQueries({ queryKey: ['weekly_goals'] });
      queryClient.invalidateQueries({ queryKey: ['weekly_goals_exists'] });
    },
  });

  return {
    unfinishedGoals: unfinishedQuery.data || [],
    needsRollover,
    isLoading: unfinishedQuery.isLoading || currentWeekQuery.isLoading,
    rolloverGoal,
    cancelGoal,
    moveToMonthlyFocus,
    closeWeek,
  };
}
