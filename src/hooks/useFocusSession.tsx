import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export function useFocusSession() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const saveFocusSession = useMutation({
    mutationFn: async ({
      taskText,
      startedAt,
      durationSeconds,
      plannedDurationSeconds,
      completed,
    }: {
      taskText: string;
      startedAt: Date;
      durationSeconds: number;
      plannedDurationSeconds: number;
      completed: boolean;
    }) => {
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase.from('focus_sessions').insert({
        user_id: user.id,
        task_text: taskText,
        started_at: startedAt.toISOString(),
        duration_seconds: durationSeconds,
        planned_duration_seconds: plannedDurationSeconds,
        completed,
      });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['focus_sessions'] });
    },
  });

  return { saveFocusSession };
}
