import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { tt } from '@/i18n/runtime';

export interface Milestone {
  id: string;
  user_id: string;
  title: string;
  achieved_at: string;
  note: string | null;
  major: boolean;
  created_at: string;
  updated_at: string;
}

export function useMilestones() {
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const key = ['body-milestones', user?.id];

  const { data: milestones = [], isLoading } = useQuery({
    queryKey: key,
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('body_milestones')
        .select('*')
        .eq('user_id', user.id)
        .order('achieved_at', { ascending: false });
      if (error) throw error;
      return data as Milestone[];
    },
    enabled: !!user,
  });

  const createMilestone = useMutation({
    mutationFn: async (input: { title: string; achieved_at: string; note?: string; major?: boolean }) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase
        .from('body_milestones')
        .insert({ user_id: user.id, ...input });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
    onError: () => toast({ title: 'Chyba', description: 'Nepodařilo se přidat milník', variant: 'destructive' }),
  });

  const updateMilestone = useMutation({
    mutationFn: async ({ id, ...fields }: { id: string; title?: string; achieved_at?: string; note?: string | null; major?: boolean }) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase
        .from('body_milestones')
        .update(fields)
        .eq('id', id)
        .eq('user_id', user.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
    onError: () => toast({ title: 'Chyba', description: 'Nepodařilo se upravit milník', variant: 'destructive' }),
  });

  const deleteMilestone = useMutation({
    mutationFn: async (id: string) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase
        .from('body_milestones')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
    onError: () => toast({ title: 'Chyba', description: 'Nepodařilo se smazat milník', variant: 'destructive' }),
  });

  return { milestones, isLoading, createMilestone, updateMilestone, deleteMilestone };
}
