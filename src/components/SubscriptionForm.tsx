import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { type Subscription, type SubscriptionInput, type BillingPeriod, type SubscriptionStatus } from '@/hooks/useSubscriptions';
import { useLanguage } from '@/i18n/LanguageContext';

interface SubscriptionFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: SubscriptionInput) => void;
  subscription?: Subscription | null;
  isSubmitting?: boolean;
}

const billingPeriods: BillingPeriod[] = ['monthly', 'yearly', 'weekly', 'one_time', 'custom'];
const statuses: SubscriptionStatus[] = ['active', 'canceled', 'paused'];

export function SubscriptionForm({ open, onOpenChange, onSubmit, subscription, isSubmitting }: SubscriptionFormProps) {
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [provider, setProvider] = useState('');
  const [cost, setCost] = useState('');
  const [currency, setCurrency] = useState('CZK');
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>('monthly');
  const [renewalDate, setRenewalDate] = useState('');
  const [autoRenew, setAutoRenew] = useState(true);
  const [status, setStatus] = useState<SubscriptionStatus>('active');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (subscription) {
      setName(subscription.name);
      setProvider(subscription.provider || '');
      setCost(subscription.cost?.toString() || '');
      setCurrency(subscription.currency || 'CZK');
      setBillingPeriod(subscription.billing_period);
      setRenewalDate(subscription.renewal_date);
      setAutoRenew(subscription.auto_renew);
      setStatus(subscription.status);
      setNotes(subscription.notes || '');
    } else {
      setName(''); setProvider(''); setCost(''); setCurrency('CZK');
      setBillingPeriod('monthly'); setRenewalDate(''); setAutoRenew(true);
      setStatus('active'); setNotes('');
    }
  }, [subscription, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !renewalDate) return;
    onSubmit({
      name: name.trim(),
      provider: provider.trim() || null,
      cost: cost ? parseFloat(cost) : null,
      currency: currency || 'CZK',
      billing_period: billingPeriod,
      renewal_date: renewalDate,
      auto_renew: autoRenew,
      status,
      notes: notes.trim() || null,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{subscription ? t('subs.formTitleEdit') : t('subs.formTitleAdd')}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">{t('subs.field.nameRequired')}</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('subs.field.namePh')} required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="provider">{t('subs.field.provider')}</Label>
            <Input id="provider" value={provider} onChange={(e) => setProvider(e.target.value)} placeholder={t('subs.field.providerPh')} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cost">{t('subs.field.cost')}</Label>
              <Input id="cost" type="number" step="0.01" value={cost} onChange={(e) => setCost(e.target.value)} placeholder="0.00" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currency">{t('subs.field.currency')}</Label>
              <Input id="currency" value={currency} onChange={(e) => setCurrency(e.target.value)} placeholder="CZK" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="billing_period">{t('subs.field.billingPeriod')}</Label>
            <Select value={billingPeriod} onValueChange={(v) => setBillingPeriod(v as BillingPeriod)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {billingPeriods.map((p) => (
                  <SelectItem key={p} value={p}>{t(`subs.period.${p}` as any)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="renewal_date">{t('subs.field.renewalDate')}</Label>
            <Input id="renewal_date" type="date" value={renewalDate} onChange={(e) => setRenewalDate(e.target.value)} required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">{t('subs.field.status')}</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as SubscriptionStatus)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {statuses.map((s) => (
                  <SelectItem key={s} value={s}>{t(`subs.status.${s}` as any)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="auto_renew">{t('subs.field.autoRenew')}</Label>
            <Switch id="auto_renew" checked={autoRenew} onCheckedChange={setAutoRenew} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">{t('subs.field.notes')}</Label>
            <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t('subs.field.notesPh')} rows={3} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" disabled={isSubmitting || !name.trim() || !renewalDate}>
              {subscription ? t('subs.btn.update') : t('subs.btn.add')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
