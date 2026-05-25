import { useState, useMemo } from 'react';
import { Plus, Search, CreditCard } from 'lucide-react';
import { parseISO, differenceInDays } from 'date-fns';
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
import { useLanguage } from '@/i18n/LanguageContext';

type FilterStatus = 'all' | SubscriptionStatus;

export default function Subscriptions() {
  const { t, locale } = useLanguage();
  const { subscriptions, isLoading, createSubscription, updateSubscription, deleteSubscription } = useSubscriptions();
  const [formOpen, setFormOpen] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState<Subscription | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterStatus>('active');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSubscriptions = useMemo(() => {
    const matched = subscriptions.filter((sub) => {
      const matchesFilter = filter === 'all' || sub.status === filter;
      const matchesSearch = sub.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (sub.provider?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
      return matchesFilter && matchesSearch;
    });

    return matched.sort((a, b) => {
      if (filter === 'all') {
        if (a.status === 'active' && b.status !== 'active') return -1;
        if (a.status !== 'active' && b.status === 'active') return 1;
      }
      if (filter === 'canceled' || (filter === 'all' && a.status === 'canceled' && b.status === 'canceled')) {
        return parseISO(b.renewal_date).getTime() - parseISO(a.renewal_date).getTime();
      }
      return parseISO(a.renewal_date).getTime() - parseISO(b.renewal_date).getTime();
    });
  }, [subscriptions, filter, searchQuery]);

  const overview = useMemo(() => {
    const activeSubscriptions = subscriptions.filter(sub => sub.status === 'active');
    const monthlyTotal = activeSubscriptions.reduce((sum, sub) => {
      if (!sub.cost) return sum;
      if (sub.billing_period === 'monthly') return sum + sub.cost;
      if (sub.billing_period === 'yearly') return sum + (sub.cost / 12);
      if (sub.billing_period === 'weekly') return sum + (sub.cost * 4.33);
      return sum;
    }, 0);
    const yearlyTotal = activeSubscriptions.reduce((sum, sub) => {
      if (!sub.cost) return sum;
      if (sub.billing_period === 'monthly') return sum + (sub.cost * 12);
      if (sub.billing_period === 'yearly') return sum + sub.cost;
      if (sub.billing_period === 'weekly') return sum + (sub.cost * 52);
      return sum;
    }, 0);
    let nextRenewalDays: number | null = null;
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const upcomingActive = activeSubscriptions
      .filter(sub => sub.renewal_date)
      .map(sub => differenceInDays(parseISO(sub.renewal_date), todayStart))
      .filter(days => days >= 0)
      .sort((a, b) => a - b);
    if (upcomingActive.length > 0) nextRenewalDays = upcomingActive[0];
    return {
      totalCount: subscriptions.length,
      activeCount: activeSubscriptions.length,
      monthlyTotal: Math.round(monthlyTotal),
      yearlyTotal: Math.round(yearlyTotal),
      nextRenewalDays,
    };
  }, [subscriptions]);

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
        <h1 className="text-2xl font-bold text-foreground">{t('subs.title')}</h1>
        <Button onClick={() => handleOpenForm()} className="gap-2">
          <Plus className="h-4 w-4" />
          {t('subs.add')}
        </Button>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="border border-border/50 rounded-lg p-4 bg-card/50">
          <p className="text-xs text-muted-foreground mb-1">{t('subs.overview.total')}</p>
          <p className="text-lg font-medium text-foreground">
            {overview.activeCount} / {overview.totalCount}
            <span className="text-xs text-muted-foreground ml-1">{t('subs.overview.active')}</span>
          </p>
        </div>
        <div className="border border-border/50 rounded-lg p-4 bg-card/50">
          <p className="text-xs text-muted-foreground mb-1">{t('subs.overview.monthly')}</p>
          <p className="text-lg font-medium text-foreground">
            {overview.monthlyTotal.toLocaleString(locale)} <span className="text-xs text-muted-foreground">CZK</span>
          </p>
        </div>
        <div className="border border-border/50 rounded-lg p-4 bg-card/50">
          <p className="text-xs text-muted-foreground mb-1">{t('subs.overview.yearly')}</p>
          <p className="text-lg font-medium text-foreground">
            {overview.yearlyTotal.toLocaleString(locale)} <span className="text-xs text-muted-foreground">CZK</span>
          </p>
        </div>
        <div className="border border-border/50 rounded-lg p-4 bg-card/50">
          <p className="text-xs text-muted-foreground mb-1">{t('subs.overview.nextRenewal')}</p>
          <p className="text-lg font-medium text-foreground">
            {overview.nextRenewalDays !== null ? (
              <>
                {overview.nextRenewalDays} <span className="text-xs text-muted-foreground">{t('subs.overview.days')}</span>
              </>
            ) : (
              <span className="text-muted-foreground">—</span>
            )}
          </p>
        </div>
      </div>

      {/* Subscriptions List */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <CardTitle className="text-lg font-medium flex-1">{t('subs.allList')}</CardTitle>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t('subs.search')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
          <Tabs value={filter} onValueChange={(v) => setFilter(v as FilterStatus)} className="mt-3">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="active">{t('subs.tab.active')}</TabsTrigger>
              <TabsTrigger value="canceled">{t('subs.tab.canceled')}</TabsTrigger>
              <TabsTrigger value="all">{t('subs.tab.all')}</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent className="space-y-3">
          {filteredSubscriptions.length === 0 ? (
            <EmptyState
              icon={CreditCard}
              title={searchQuery ? t('subs.emptySearch') : t('subs.emptyList')}
              description={searchQuery ? t('subs.emptySearchDesc') : t('subs.emptyListDesc')}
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
            <AlertDialogTitle>{t('subs.deleteTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('subs.deleteDesc')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {t('common.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
