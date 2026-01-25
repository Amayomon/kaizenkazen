import { differenceInDays, parseISO, format } from 'date-fns';
import { Edit2, Trash2, RefreshCw, AlertCircle, Pause, XCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { type Subscription } from '@/hooks/useSubscriptions';
import { cn } from '@/lib/utils';

interface SubscriptionCardProps {
  subscription: Subscription;
  onEdit: (subscription: Subscription) => void;
  onDelete: (id: string) => void;
}

const billingPeriodLabels: Record<string, string> = {
  monthly: 'Monthly',
  yearly: 'Yearly',
  weekly: 'Weekly',
  one_time: 'One-time',
  custom: 'Custom',
};

export function SubscriptionCard({ subscription, onEdit, onDelete }: SubscriptionCardProps) {
  const renewalDate = parseISO(subscription.renewal_date);
  const today = new Date();
  const daysUntilRenewal = differenceInDays(renewalDate, today);

  const getStatusIcon = () => {
    switch (subscription.status) {
      case 'canceled':
        return <XCircle className="h-4 w-4" />;
      case 'paused':
        return <Pause className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const getStatusBadgeVariant = () => {
    switch (subscription.status) {
      case 'active':
        return 'default';
      case 'canceled':
        return 'destructive';
      case 'paused':
        return 'secondary';
      default:
        return 'default';
    }
  };

  const getDaysLabel = () => {
    if (daysUntilRenewal < 0) {
      return `${Math.abs(daysUntilRenewal)} days overdue`;
    }
    if (daysUntilRenewal === 0) {
      return 'Renews today';
    }
    if (daysUntilRenewal === 1) {
      return 'Renews tomorrow';
    }
    return `${daysUntilRenewal} days`;
  };

  return (
    <Card className={cn(
      "transition-all",
      subscription.status === 'canceled' && "opacity-60",
      daysUntilRenewal <= 7 && daysUntilRenewal >= 0 && subscription.status === 'active' && "border-primary/50"
    )}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-medium text-foreground truncate">{subscription.name}</h3>
              <Badge variant={getStatusBadgeVariant()} className="text-xs capitalize flex items-center gap-1">
                {getStatusIcon()}
                {subscription.status}
              </Badge>
            </div>
            
            {subscription.provider && (
              <p className="text-sm text-muted-foreground truncate">{subscription.provider}</p>
            )}

            <div className="flex flex-wrap items-center gap-2 mt-2 text-sm">
              {subscription.cost !== null && (
                <span className="font-medium text-foreground">
                  {subscription.cost.toLocaleString()} {subscription.currency || 'CZK'}
                </span>
              )}
              <Badge variant="outline" className="text-xs">
                {billingPeriodLabels[subscription.billing_period]}
              </Badge>
              {subscription.auto_renew && (
                <span className="flex items-center gap-1 text-muted-foreground text-xs">
                  <RefreshCw className="h-3 w-3" />
                  Auto
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 mt-2 text-sm">
              <span className="text-muted-foreground">
                {format(renewalDate, 'MMM d, yyyy')}
              </span>
              <span className={cn(
                "text-xs px-2 py-0.5 rounded-full",
                daysUntilRenewal < 0 && "bg-destructive/10 text-destructive",
                daysUntilRenewal >= 0 && daysUntilRenewal <= 7 && "bg-primary/10 text-primary",
                daysUntilRenewal > 7 && "bg-muted text-muted-foreground"
              )}>
                {getDaysLabel()}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => onEdit(subscription)}
            >
              <Edit2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive hover:text-destructive"
              onClick={() => onDelete(subscription.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
