import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { tt } from '@/i18n/runtime';

export interface BodyExercise {
  id: string;
  routine_id: string;
  user_id: string;
  name: string;
  position: number;
  created_at: string;
}

export interface BodyRoutine {
  id: string;
  user_id: string;
  title: string;
  position: number;
  created_at: string;
  updated_at: string;
  exercises: BodyExercise[];
}

export function useBody() {
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const key = ['body-routines', user?.id];

  const { data: routines = [], isLoading } = useQuery({
    queryKey: key,
    queryFn: async () => {
      if (!user) return [];
      const { data: rData, error: rErr } = await supabase
        .from('body_routines')
        .select('*')
        .eq('user_id', user.id)
        .order('position');
      if (rErr) throw rErr;

      const { data: eData, error: eErr } = await supabase
        .from('body_exercises')
        .select('*')
        .eq('user_id', user.id)
        .order('position');
      if (eErr) throw eErr;

      const exercisesByRoutine = new Map<string, BodyExercise[]>();
      (eData as BodyExercise[]).forEach((e) => {
        const list = exercisesByRoutine.get(e.routine_id) || [];
        list.push(e);
        exercisesByRoutine.set(e.routine_id, list);
      });

      return (rData as any[]).map((r) => ({
        ...r,
        exercises: exercisesByRoutine.get(r.id) || [],
      })) as BodyRoutine[];
    },
    enabled: !!user,
  });

  const createRoutine = useMutation({
    mutationFn: async ({ title, exercises }: { title: string; exercises: string[] }) => {
      if (!user) throw new Error('Not authenticated');
      const maxPos = routines.length;
      const { data, error } = await supabase
        .from('body_routines')
        .insert({ user_id: user.id, title, position: maxPos })
        .select()
        .single();
      if (error) throw error;

      if (exercises.length > 0) {
        const rows = exercises.map((name, i) => ({
          routine_id: data.id,
          user_id: user.id,
          name,
          position: i,
        }));
        const { error: eErr } = await supabase.from('body_exercises').insert(rows);
        if (eErr) throw eErr;
      }
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
    onError: () => toast({ title: 'Chyba', description: 'Nepodařilo se vytvořit rutinu', variant: 'destructive' }),
  });

  const updateRoutine = useMutation({
    mutationFn: async ({ id, title, exercises }: { id: string; title: string; exercises: string[] }) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase
        .from('body_routines')
        .update({ title })
        .eq('id', id)
        .eq('user_id', user.id);
      if (error) throw error;

      // Replace exercises: delete old, insert new
      await supabase.from('body_exercises').delete().eq('routine_id', id).eq('user_id', user.id);
      if (exercises.length > 0) {
        const rows = exercises.map((name, i) => ({
          routine_id: id,
          user_id: user.id,
          name,
          position: i,
        }));
        const { error: eErr } = await supabase.from('body_exercises').insert(rows);
        if (eErr) throw eErr;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
    onError: () => toast({ title: 'Chyba', description: 'Nepodařilo se upravit rutinu', variant: 'destructive' }),
  });

  const deleteRoutine = useMutation({
    mutationFn: async (id: string) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase
        .from('body_routines')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
    onError: () => toast({ title: 'Chyba', description: 'Nepodařilo se smazat rutinu', variant: 'destructive' }),
  });

  return { routines, isLoading, createRoutine, updateRoutine, deleteRoutine };
}
