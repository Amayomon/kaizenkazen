import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';
import { getTodayDateString } from '@/lib/dates';
import { tt } from '@/i18n/runtime';

export interface Habit {
  id: string;
  user_id: string;
  name: string;
  emoji: string | null;
  is_active: boolean;
  position: number;
  created_at: string;
  updated_at: string;
}

export interface HabitLog {
  id: string;
  habit_id: string;
  user_id: string;
  completed_date: string;
  created_at: string;
}

export interface PrimaryHabitDaily {
  id: string;
  user_id: string;
  habit_id: string;
  date: string;
  created_at: string;
}

const MAX_ACTIVE_HABITS = 8;

export function useHabits() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const today = getTodayDateString();

  const habitsQuery = useQuery({
    queryKey: ['habits', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('habits')
        .select('*')
        .order('position', { ascending: true });
      
      if (error) throw error;
      return data as Habit[];
    },
    enabled: !!user,
  });

  const habitLogsQuery = useQuery({
    queryKey: ['habit_logs', user?.id],
    queryFn: async () => {
      // Supabase vrací max. 1000 řádků na dotaz — záznamy načítáme po stránkách,
      // jinak by novější dny chyběly (kalendář i heatmapa by je neukázaly).
      const PAGE = 1000;
      const all: HabitLog[] = [];
      for (let from = 0; ; from += PAGE) {
        const { data, error } = await supabase
          .from('habit_logs')
          .select('*')
          .order('completed_date', { ascending: true })
          .order('id', { ascending: true })
          .range(from, from + PAGE - 1);
        if (error) throw error;
        all.push(...((data ?? []) as HabitLog[]));
        if (!data || data.length < PAGE) break;
      }
      return all;
    },
    enabled: !!user,
  });

  const primaryHabitQuery = useQuery({
    queryKey: ['primary_habit_daily', user?.id, today],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('primary_habit_daily')
        .select('*')
        .eq('date', today)
        .maybeSingle();
      
      if (error) throw error;
      return data as PrimaryHabitDaily | null;
    },
    enabled: !!user,
  });

  const createHabit = useMutation({
    mutationFn: async ({ name, emoji }: { name: string; emoji?: string }) => {
      if (!user) throw new Error('Not authenticated');
      
      const activeHabits = habitsQuery.data?.filter(h => h.is_active) || [];
      if (activeHabits.length >= MAX_ACTIVE_HABITS) {
        throw new Error(`Maximum ${MAX_ACTIVE_HABITS} active habits allowed`);
      }

      const { data, error } = await supabase
        .from('habits')
        .insert({
          user_id: user.id,
          name,
          emoji: emoji || '✅',
          position: activeHabits.length,
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['habits'] });
      toast.success(tt('habits.created'));
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const updateHabit = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Habit> & { id: string }) => {
      const { data, error } = await supabase
        .from('habits')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['habits'] });
    },
  });

  const deleteHabit = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('habits')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['habits'] });
      queryClient.invalidateQueries({ queryKey: ['habit_logs'] });
      toast.success(tt('habits.deleted'));
    },
  });

  const toggleHabitLog = useMutation({
    mutationFn: async ({ habitId, date }: { habitId: string; date: string }) => {
      if (!user) throw new Error('Not authenticated');

      // Check if log exists
      const { data: existing } = await supabase
        .from('habit_logs')
        .select('id')
        .eq('habit_id', habitId)
        .eq('completed_date', date)
        .limit(1)
        .maybeSingle();

      if (existing) {
        // Remove log
        const { error } = await supabase
          .from('habit_logs')
          .delete()
          .eq('id', existing.id);
        if (error) throw error;
        return { action: 'removed' };
      } else {
        // Add log
        const { error } = await supabase
          .from('habit_logs')
          .insert({
            habit_id: habitId,
            user_id: user.id,
            completed_date: date,
          });
        if (error) throw error;
        return { action: 'added' };
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['habit_logs'] });
    },
    onError: (error) => {
      console.error('Habit toggle failed', error);
      toast.error('Návyk se nepodařilo uložit. Zkus to znovu.');
    },
  });

  const setPrimaryHabit = useMutation({
    mutationFn: async (habitId: string | null) => {
      if (!user) throw new Error('Not authenticated');

      // First, delete any existing primary habit for today
      await supabase
        .from('primary_habit_daily')
        .delete()
        .eq('user_id', user.id)
        .eq('date', today);

      // If habitId is null, just remove primary (already done above)
      if (!habitId) {
        return null;
      }

      // Insert the new primary habit
      const { data, error } = await supabase
        .from('primary_habit_daily')
        .insert({
          user_id: user.id,
          habit_id: habitId,
          date: today,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['primary_habit_daily'] });
    },
  });

  const activeHabits = habitsQuery.data?.filter(h => h.is_active) || [];
  const primaryHabitId = primaryHabitQuery.data?.habit_id || null;

  const isHabitCompleted = (habitId: string, date: string): boolean => {
    return habitLogsQuery.data?.some(
      log => log.habit_id === habitId && log.completed_date === date
    ) || false;
  };

  const getHabitLogs = (habitId: string): string[] => {
    return habitLogsQuery.data
      ?.filter(log => log.habit_id === habitId)
      .map(log => log.completed_date) || [];
  };

  return {
    habits: habitsQuery.data || [],
    activeHabits,
    habitLogs: habitLogsQuery.data || [],
    isLoading: habitsQuery.isLoading || habitLogsQuery.isLoading || primaryHabitQuery.isLoading,
    createHabit,
    updateHabit,
    deleteHabit,
    toggleHabitLog,
    isHabitCompleted,
    getHabitLogs,
    canAddHabit: activeHabits.length < MAX_ACTIVE_HABITS,
    maxHabits: MAX_ACTIVE_HABITS,
    primaryHabitId,
    setPrimaryHabit,
  };
}
