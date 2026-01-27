import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface AnnualCompass {
  id: string;
  user_id: string;
  year: number;
  compass_text: string;
  created_at: string;
  updated_at: string;
}

export function useAnnualCompass() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const currentYear = new Date().getFullYear();

  const compassQuery = useQuery({
    queryKey: ['annual-compass', user?.id, currentYear],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from('annual_compass')
        .select('*')
        .eq('user_id', user.id)
        .eq('year', currentYear)
        .maybeSingle();

      if (error) throw error;
      return data as AnnualCompass | null;
    },
    enabled: !!user,
  });

  const saveCompass = useMutation({
    mutationFn: async (compassText: string) => {
      if (!user) throw new Error('Not authenticated');

      const trimmed = compassText.trim();
      
      // If empty, delete the compass
      if (!trimmed) {
        const { error } = await supabase
          .from('annual_compass')
          .delete()
          .eq('user_id', user.id)
          .eq('year', currentYear);
        if (error) throw error;
        return null;
      }

      // Upsert the compass
      const { data, error } = await supabase
        .from('annual_compass')
        .upsert(
          {
            user_id: user.id,
            year: currentYear,
            compass_text: trimmed,
          },
          { onConflict: 'user_id,year' }
        )
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['annual-compass', user?.id, currentYear] });
    },
  });

  return {
    compassText: compassQuery.data?.compass_text || '',
    isLoading: compassQuery.isLoading,
    saveCompass,
  };
}
