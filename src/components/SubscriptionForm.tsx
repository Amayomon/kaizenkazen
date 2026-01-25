import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { type Subscription, type SubscriptionInput, type BillingPeriod, type SubscriptionStatus } from '@/hooks/useSubscriptions';

interface SubscriptionFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: SubscriptionInput) => void;
  subscription?: Subscription | null;
  isSubmitting?: boolean;
}

const billingPeriodOptions: { value: BillingPeriod; label: string }[] = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'one_time', label: 'One-time' },
  { value: 'custom', label: 'Custom' },
];

const statusOptions: { value: SubscriptionStatus; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'canceled', label: 'Canceled' },
  { value: 'paused', label: 'Paused' },
];

export function SubscriptionForm({ open, onOpenChange, onSubmit, subscription, isSubmitting }: SubscriptionFormProps) {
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
      resetForm();
    }
  }, [subscription, open]);

  const resetForm = () => {
    setName('');
    setProvider('');
    setCost('');
    setCurrency('CZK');
    setBillingPeriod('monthly');
    setRenewalDate('');
    setAutoRenew(true);
    setStatus('active');
    setNotes('');
  };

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
          <DialogTitle>{subscription ? 'Edit Subscription' : 'Add Subscription'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Netflix, Spotify..."
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="provider">Provider</Label>
            <Input
              id="provider"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              placeholder="Company or service name"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cost">Cost</Label>
              <Input
                id="cost"
                type="number"
                step="0.01"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Input
                id="currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                placeholder="CZK"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="billing_period">Billing Period *</Label>
            <Select value={billingPeriod} onValueChange={(v) => setBillingPeriod(v as BillingPeriod)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {billingPeriodOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="renewal_date">Renewal Date *</Label>
            <Input
              id="renewal_date"
              type="date"
              value={renewalDate}
              onChange={(e) => setRenewalDate(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as SubscriptionStatus)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="auto_renew">Auto-renew</Label>
            <Switch
              id="auto_renew"
              checked={autoRenew}
              onCheckedChange={setAutoRenew}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional notes..."
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || !name.trim() || !renewalDate}>
              {subscription ? 'Update' : 'Add'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
