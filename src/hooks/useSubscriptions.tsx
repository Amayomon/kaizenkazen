import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

export type BillingPeriod = 'monthly' | 'yearly' | 'weekly' | 'one_time' | 'custom';
export type SubscriptionStatus = 'active' | 'canceled' | 'paused';

export interface Subscription {
  id: string;
  user_id: string;
  name: string;
  provider: string | null;
  cost: number | null;
  currency: string | null;
  billing_period: BillingPeriod;
  renewal_date: string;
  auto_renew: boolean;
  status: SubscriptionStatus;
  notes: string | null;
  created_at: string;
}

export interface SubscriptionInput {
  name: string;
  provider?: string | null;
  cost?: number | null;
  currency?: string | null;
  billing_period: BillingPeriod;
  renewal_date: string;
  auto_renew?: boolean;
  status?: SubscriptionStatus;
  notes?: string | null;
}

export function useSubscriptions() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: subscriptions = [], isLoading } = useQuery({
    queryKey: ['subscriptions', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .order('renewal_date', { ascending: true });

      if (error) throw error;
      return data as Subscription[];
    },
    enabled: !!user,
  });

  const createSubscription = useMutation({
    mutationFn: async (input: SubscriptionInput) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase
        .from('subscriptions')
        .insert({
          ...input,
          user_id: user.id,
        });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      toast({ title: 'Subscription added' });
    },
    onError: (error) => {
      toast({ title: 'Error adding subscription', description: error.message, variant: 'destructive' });
    },
  });

  const updateSubscription = useMutation({
    mutationFn: async ({ id, ...input }: SubscriptionInput & { id: string }) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase
        .from('subscriptions')
        .update(input)
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      toast({ title: 'Subscription updated' });
    },
    onError: (error) => {
      toast({ title: 'Error updating subscription', description: error.message, variant: 'destructive' });
    },
  });

  const deleteSubscription = useMutation({
    mutationFn: async (id: string) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase
        .from('subscriptions')
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      toast({ title: 'Subscription deleted' });
    },
    onError: (error) => {
      toast({ title: 'Error deleting subscription', description: error.message, variant: 'destructive' });
    },
  });

  return {
    subscriptions,
    isLoading,
    createSubscription,
    updateSubscription,
    deleteSubscription,
  };
}
