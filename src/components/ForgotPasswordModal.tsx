import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { useIsMobile } from '@/hooks/use-mobile';
import { z } from 'zod';
import { toast } from 'sonner';
import { useLanguage } from '@/i18n/LanguageContext';

export default function ForgotPasswordModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const isMobile = useIsMobile();
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const { t } = useLanguage();

  const emailSchema = z.string().email(t('forgot.invalidEmail'));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = emailSchema.safeParse(email);
    if (!validation.success) {
      toast.error(validation.error.errors[0].message);
      return;
    }
    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) {
        toast.error(error.message);
      } else {
        setSent(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    setTimeout(() => {
      setSent(false);
      setEmail('');
    }, 250);
  };

  const content = (
    <>
      <div className="space-y-1 text-center md:text-center">
        <h2 className="text-base font-medium text-foreground">{t('forgot.title')}</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {t('forgot.description')}
        </p>
      </div>

      {!sent ? (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-xs text-muted-foreground mb-1.5 block">{t('auth.email')}</label>
            <Input
              autoFocus
              type="email"
              placeholder={t('auth.emailPlaceholder')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="flex items-center gap-3 pt-1">
            <Button
              type="submit"
              disabled={isSubmitting}
              variant="secondary"
              className="flex-1"
            >
              {isSubmitting ? t('forgot.sending') : t('forgot.sendLink')}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={handleClose}
              className="text-muted-foreground hover:text-foreground"
            >
              {t('common.cancel')}
            </Button>
          </div>
        </form>
      ) : (
        <div className="mt-6 space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            {t('forgot.sent')}
          </p>
          <Button
            type="button"
            variant="ghost"
            onClick={handleClose}
            className="w-full text-muted-foreground hover:text-foreground"
          >
            {t('common.close')}
          </Button>
        </div>
      )}
    </>
  );

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="bottom"
          className="max-w-none rounded-t-xl border-t border-border/50 bg-background p-6 shadow-lg outline-none"
        >
          <SheetHeader className="text-left space-y-1 pb-0">
            <SheetTitle className="text-base font-medium text-foreground sr-only">{t('forgot.title')}</SheetTitle>
            <SheetDescription className="sr-only">
              {t('forgot.description')}
            </SheetDescription>
          </SheetHeader>
          {content}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[400px] p-6 backdrop-blur-sm bg-background/95 border border-border/30 shadow-medium outline-none gap-0">
        <DialogHeader className="space-y-1 pb-0">
          <DialogTitle className="text-base font-medium text-foreground sr-only">{t('forgot.title')}</DialogTitle>
          <DialogDescription className="sr-only">
            {t('forgot.description')}
          </DialogDescription>
        </DialogHeader>
        {content}
      </DialogContent>
    </Dialog>
  );
}
