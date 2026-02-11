import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { addMonths, addYears, addWeeks, parseISO, startOfDay, format } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

function rollForwardDate(renewalDate: string, billingPeriod: string): string | null {
  if (billingPeriod === 'one_time' || billingPeriod === 'custom') return null;
  const today = startOfDay(new Date());
  let date = parseISO(renewalDate);
  if (date >= today) return null;
  const addFn = billingPeriod === 'yearly' ? addYears
    : billingPeriod === 'weekly' ? addWeeks
    : addMonths;
  while (date < today) {
    date = addFn(date, 1);
  }
  return format(date, 'yyyy-MM-dd');
}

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
      const subs = data as Subscription[];

      // Roll forward recurring active subscriptions with past renewal dates
      for (const sub of subs) {
        if (sub.status !== 'active') continue;
        const newDate = rollForwardDate(sub.renewal_date, sub.billing_period);
        if (newDate) {
          sub.renewal_date = newDate;
          supabase.from('subscriptions').update({ renewal_date: newDate }).eq('id', sub.id);
        }
      }

      return subs;

      return subs;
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
