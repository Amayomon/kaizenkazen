import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { getTodayDateString } from '@/lib/dates';

interface PrimaryFocus {
  id: string;
  user_id: string;
  date: string;
  task_text: string;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
}

export function usePrimaryFocus(dateOverride?: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const targetDate = dateOverride || getTodayDateString();

  const focusQuery = useQuery({
    queryKey: ['primary_focus', user?.id, targetDate],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('primary_focus')
        .select('*')
        .eq('date', targetDate)
        .maybeSingle();

      if (error) throw error;
      return data as PrimaryFocus | null;
    },
    enabled: !!user,
  });

  const setFocus = useMutation({
    mutationFn: async (taskText: string) => {
      if (!user) throw new Error('Not authenticated');

      // Check if there's an existing focus for today
      const { data: existing } = await supabase
        .from('primary_focus')
        .select('id')
        .eq('date', targetDate)
        .maybeSingle();

      if (existing) {
        // Update existing
        const { error } = await supabase
          .from('primary_focus')
          .update({ task_text: taskText })
          .eq('id', existing.id);
        if (error) throw error;
      } else {
        // Create new
        const { error } = await supabase
          .from('primary_focus')
          .insert({
            user_id: user.id,
            date: targetDate,
            task_text: taskText,
          });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['primary_focus', user?.id, targetDate] });
    },
  });

  const toggleCompleted = useMutation({
    mutationFn: async () => {
      if (!focusQuery.data) throw new Error('No focus to toggle');

      const { error } = await supabase
        .from('primary_focus')
        .update({ is_completed: !focusQuery.data.is_completed })
        .eq('id', focusQuery.data.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['primary_focus', user?.id, targetDate] });
    },
  });

  const deleteFocus = useMutation({
    mutationFn: async () => {
      if (!focusQuery.data) throw new Error('No focus to delete');

      const { error } = await supabase
        .from('primary_focus')
        .delete()
        .eq('id', focusQuery.data.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['primary_focus', user?.id, targetDate] });
    },
  });

  return {
    focus: focusQuery.data,
    isLoading: focusQuery.isLoading,
    setFocus,
    toggleCompleted,
    deleteFocus,
  };
}
