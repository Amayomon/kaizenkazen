import { useState, useMemo } from 'react';
import { Plus, Search, CreditCard } from 'lucide-react';
import { addDays, parseISO, isAfter, isBefore, differenceInDays } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useSubscriptions, type Subscription, type SubscriptionInput, type SubscriptionStatus } from '@/hooks/useSubscriptions';
import { SubscriptionForm } from '@/components/SubscriptionForm';
import { SubscriptionCard } from '@/components/SubscriptionCard';
import { EmptyState } from '@/components/EmptyState';

type FilterStatus = 'all' | SubscriptionStatus;

export default function Subscriptions() {
  const { subscriptions, isLoading, createSubscription, updateSubscription, deleteSubscription } = useSubscriptions();
  const [formOpen, setFormOpen] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState<Subscription | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterStatus>('active');
  const [searchQuery, setSearchQuery] = useState('');

  const today = new Date();
  const thirtyDaysFromNow = addDays(today, 30);

  // Overview calculations
  const overview = useMemo(() => {
    const activeSubscriptions = subscriptions.filter(sub => sub.status === 'active');
    const totalCount = subscriptions.length;
    const activeCount = activeSubscriptions.length;

    // Monthly total: monthly full, yearly/12, exclude one_time and custom
    const monthlyTotal = activeSubscriptions.reduce((sum, sub) => {
      if (!sub.cost) return sum;
      if (sub.billing_period === 'monthly') return sum + sub.cost;
      if (sub.billing_period === 'yearly') return sum + (sub.cost / 12);
      if (sub.billing_period === 'weekly') return sum + (sub.cost * 4.33); // ~weeks per month
      return sum; // one_time and custom excluded
    }, 0);

    // Yearly total: monthly*12, yearly full, exclude one_time and custom
    const yearlyTotal = activeSubscriptions.reduce((sum, sub) => {
      if (!sub.cost) return sum;
      if (sub.billing_period === 'monthly') return sum + (sub.cost * 12);
      if (sub.billing_period === 'yearly') return sum + sub.cost;
      if (sub.billing_period === 'weekly') return sum + (sub.cost * 52);
      return sum; // one_time and custom excluded
    }, 0);

    // Next renewal: days until nearest active subscription renewal
    let nextRenewalDays: number | null = null;
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const upcomingActive = activeSubscriptions
      .filter(sub => sub.renewal_date)
      .map(sub => {
        const renewalDate = parseISO(sub.renewal_date);
        return differenceInDays(renewalDate, todayStart);
      })
      .filter(days => days >= 0)
      .sort((a, b) => a - b);

    if (upcomingActive.length > 0) {
      nextRenewalDays = upcomingActive[0];
    }

    return {
      totalCount,
      activeCount,
      monthlyTotal: Math.round(monthlyTotal),
      yearlyTotal: Math.round(yearlyTotal),
      nextRenewalDays,
    };
  }, [subscriptions]);

  const upcomingSubscriptions = useMemo(() => {
    return subscriptions
      .filter((sub) => {
        const renewalDate = parseISO(sub.renewal_date);
        return (
          sub.status === 'active' &&
          isAfter(renewalDate, today) &&
          isBefore(renewalDate, thirtyDaysFromNow)
        );
      })
      .sort((a, b) => parseISO(a.renewal_date).getTime() - parseISO(b.renewal_date).getTime());
  }, [subscriptions, today, thirtyDaysFromNow]);

  const filteredSubscriptions = useMemo(() => {
    return subscriptions.filter((sub) => {
      const matchesFilter = filter === 'all' || sub.status === filter;
      const matchesSearch = sub.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (sub.provider?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
      return matchesFilter && matchesSearch;
    });
  }, [subscriptions, filter, searchQuery]);

  const handleOpenForm = (subscription?: Subscription) => {
    setEditingSubscription(subscription || null);
    setFormOpen(true);
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setEditingSubscription(null);
  };

  const handleSubmit = (data: SubscriptionInput) => {
    if (editingSubscription) {
      updateSubscription.mutate({ ...data, id: editingSubscription.id }, {
        onSuccess: handleCloseForm,
      });
    } else {
      createSubscription.mutate(data, {
        onSuccess: handleCloseForm,
      });
    }
  };

  const handleDelete = () => {
    if (deleteId) {
      deleteSubscription.mutate(deleteId, {
        onSuccess: () => setDeleteId(null),
      });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Subscriptions</h1>
        <Button onClick={() => handleOpenForm()} className="gap-2">
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="border border-border/50 rounded-lg p-4 bg-card/50">
          <p className="text-xs text-muted-foreground mb-1">Total</p>
          <p className="text-lg font-medium text-foreground">
            {overview.activeCount} / {overview.totalCount}
            <span className="text-xs text-muted-foreground ml-1">active</span>
          </p>
        </div>
        <div className="border border-border/50 rounded-lg p-4 bg-card/50">
          <p className="text-xs text-muted-foreground mb-1">Monthly</p>
          <p className="text-lg font-medium text-foreground">
            {overview.monthlyTotal.toLocaleString('cs-CZ')} <span className="text-xs text-muted-foreground">CZK</span>
          </p>
        </div>
        <div className="border border-border/50 rounded-lg p-4 bg-card/50">
          <p className="text-xs text-muted-foreground mb-1">Yearly</p>
          <p className="text-lg font-medium text-foreground">
            {overview.yearlyTotal.toLocaleString('cs-CZ')} <span className="text-xs text-muted-foreground">CZK</span>
          </p>
        </div>
        <div className="border border-border/50 rounded-lg p-4 bg-card/50">
          <p className="text-xs text-muted-foreground mb-1">Next Renewal</p>
          <p className="text-lg font-medium text-foreground">
            {overview.nextRenewalDays !== null ? (
              <>
                {overview.nextRenewalDays} <span className="text-xs text-muted-foreground">days</span>
              </>
            ) : (
              <span className="text-muted-foreground">—</span>
            )}
          </p>
        </div>
      </div>

      {/* Upcoming Renewals */}
      {upcomingSubscriptions.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-medium">Upcoming Renewals</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingSubscriptions.map((sub) => (
              <SubscriptionCard
                key={sub.id}
                subscription={sub}
                onEdit={handleOpenForm}
                onDelete={setDeleteId}
              />
            ))}
          </CardContent>
        </Card>
      )}

      {/* All Subscriptions */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <CardTitle className="text-lg font-medium flex-1">All Subscriptions</CardTitle>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search subscriptions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
          <Tabs value={filter} onValueChange={(v) => setFilter(v as FilterStatus)} className="mt-3">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="canceled">Canceled</TabsTrigger>
              <TabsTrigger value="all">All</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent className="space-y-3">
          {filteredSubscriptions.length === 0 ? (
            <EmptyState
              icon={CreditCard}
              title={searchQuery ? "No matches found" : "No subscriptions yet"}
              description={searchQuery ? "Try a different search term" : "Add your first subscription to start tracking"}
            />
          ) : (
            filteredSubscriptions.map((sub) => (
              <SubscriptionCard
                key={sub.id}
                subscription={sub}
                onEdit={handleOpenForm}
                onDelete={setDeleteId}
              />
            ))
          )}
        </CardContent>
      </Card>

      {/* Form Modal */}
      <SubscriptionForm
        open={formOpen}
        onOpenChange={handleCloseForm}
        onSubmit={handleSubmit}
        subscription={editingSubscription}
        isSubmitting={createSubscription.isPending || updateSubscription.isPending}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Subscription?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The subscription will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
