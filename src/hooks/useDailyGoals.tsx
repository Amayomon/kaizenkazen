import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export interface DailyGoal {
  id: string;
  user_id: string;
  name: string;
  is_active: boolean;
  position: number;
  created_at: string;
  updated_at: string;
}

export interface DailyGoalLog {
  id: string;
  daily_goal_id: string;
  user_id: string;
  completed_date: string;
  created_at: string;
}

const MAX_ACTIVE_DAILY_GOALS = 8;

export function useDailyGoals() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const goalsQuery = useQuery({
    queryKey: ['daily_goals', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('daily_goals')
        .select('*')
        .order('position', { ascending: true });
      
      if (error) throw error;
      return data as DailyGoal[];
    },
    enabled: !!user,
  });

  const logsQuery = useQuery({
    queryKey: ['daily_goal_logs', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('daily_goal_logs')
        .select('*');
      
      if (error) throw error;
      return data as DailyGoalLog[];
    },
    enabled: !!user,
  });

  const createGoal = useMutation({
    mutationFn: async ({ name }: { name: string }) => {
      if (!user) throw new Error('Not authenticated');
      
      const activeGoals = goalsQuery.data?.filter(g => g.is_active) || [];
      if (activeGoals.length >= MAX_ACTIVE_DAILY_GOALS) {
        throw new Error(`Maximum ${MAX_ACTIVE_DAILY_GOALS} active daily goals allowed`);
      }

      const { data, error } = await supabase
        .from('daily_goals')
        .insert({
          user_id: user.id,
          name,
          position: activeGoals.length,
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['daily_goals'] });
      toast.success('Daily goal created!');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const updateGoal = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<DailyGoal> & { id: string }) => {
      const { data, error } = await supabase
        .from('daily_goals')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['daily_goals'] });
    },
  });

  const deleteGoal = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('daily_goals')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['daily_goals'] });
      queryClient.invalidateQueries({ queryKey: ['daily_goal_logs'] });
      toast.success('Daily goal deleted');
    },
  });

  const toggleLog = useMutation({
    mutationFn: async ({ goalId, date }: { goalId: string; date: string }) => {
      if (!user) throw new Error('Not authenticated');

      const { data: existing } = await supabase
        .from('daily_goal_logs')
        .select('id')
        .eq('daily_goal_id', goalId)
        .eq('completed_date', date)
        .single();

      if (existing) {
        const { error } = await supabase
          .from('daily_goal_logs')
          .delete()
          .eq('id', existing.id);
        if (error) throw error;
        return { action: 'removed' };
      } else {
        const { error } = await supabase
          .from('daily_goal_logs')
          .insert({
            daily_goal_id: goalId,
            user_id: user.id,
            completed_date: date,
          });
        if (error) throw error;
        return { action: 'added' };
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['daily_goal_logs'] });
    },
  });

  const activeGoals = goalsQuery.data?.filter(g => g.is_active) || [];

  const isGoalCompleted = (goalId: string, date: string): boolean => {
    return logsQuery.data?.some(
      log => log.daily_goal_id === goalId && log.completed_date === date
    ) || false;
  };

  const getGoalLogs = (goalId: string): string[] => {
    return logsQuery.data
      ?.filter(log => log.daily_goal_id === goalId)
      .map(log => log.completed_date) || [];
  };

  return {
    goals: goalsQuery.data || [],
    activeGoals,
    logs: logsQuery.data || [],
    isLoading: goalsQuery.isLoading || logsQuery.isLoading,
    createGoal,
    updateGoal,
    deleteGoal,
    toggleLog,
    isGoalCompleted,
    getGoalLogs,
    canAddGoal: activeGoals.length < MAX_ACTIVE_DAILY_GOALS,
    maxGoals: MAX_ACTIVE_DAILY_GOALS,
  };
}
