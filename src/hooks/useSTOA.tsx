import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { tt } from '@/i18n/runtime';

export type STOATag = 'thought' | 'quote' | 'question';

export interface STOAEntry {
  id: string;
  user_id: string;
  content: string;
  tag: STOATag | null;
  author: string | null;
  created_at: string;
  updated_at: string;
}

export function useSTOA() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ['stoa-entries', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from('stoa_entries')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as STOAEntry[];
    },
    enabled: !!user,
  });

  const createEntry = useMutation({
    mutationFn: async ({ content, tag, author }: { content: string; tag?: STOATag | null; author?: string | null }) => {
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('stoa_entries')
        .insert({
          user_id: user.id,
          content,
          tag: tag || null,
          author: author || null,
        } as any)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stoa-entries'] });
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to create entry',
        variant: 'destructive',
      });
    },
  });

  const updateEntry = useMutation({
    mutationFn: async ({ id, content, tag, author }: { id: string; content: string; tag?: STOATag | null; author?: string | null }) => {
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('stoa_entries')
        .update({ content, tag: tag || null, author: author || null } as any)
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stoa-entries'] });
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to update entry',
        variant: 'destructive',
      });
    },
  });

  const deleteEntry = useMutation({
    mutationFn: async (id: string) => {
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('stoa_entries')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stoa-entries'] });
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to delete entry',
        variant: 'destructive',
      });
    },
  });

  return {
    entries,
    isLoading,
    createEntry,
    updateEntry,
    deleteEntry,
  };
}
