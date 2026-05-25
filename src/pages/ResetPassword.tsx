import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { toast } from 'sonner';
import { z } from 'zod';
import { useLanguage } from '@/i18n/LanguageContext';

export default function ResetPassword() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const passwordSchema = z.string().min(6, t('auth.passwordTooShort'));
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isValidSession, setIsValidSession] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.includes('type=recovery') || hash.includes('access_token')) {
      setIsValidSession(true);
    }
    setChecking(false);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = passwordSchema.safeParse(password);
    if (!validation.success) {
      toast.error(validation.error.errors[0].message);
      return;
    }
    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        toast.error(error.message);
      } else {
        toast.success(t('reset.success'));
        navigate('/auth');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-warm">
        <p className="text-muted-foreground animate-pulse">{t('common.checking')}</p>
      </div>
    );
  }

  if (!isValidSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-warm p-4">
        <Card className="w-full max-w-md shadow-medium border-border/30">
          <CardHeader className="space-y-1">
            <CardTitle className="text-lg font-medium">{t('reset.invalidLinkTitle')}</CardTitle>
            <CardDescription className="text-sm text-muted-foreground leading-relaxed">
              {t('reset.invalidLinkDescription')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate('/auth')} variant="ghost" className="w-full text-muted-foreground hover:text-foreground">
              {t('reset.backToSignIn')}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-warm p-4">
      <Card className="w-full max-w-md shadow-medium border-border/30">
        <CardHeader className="space-y-1">
          <CardTitle className="text-lg font-medium">{t('reset.title')}</CardTitle>
          <CardDescription className="text-sm text-muted-foreground leading-relaxed">
            {t('reset.description')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">{t('reset.newPassword')}</label>
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
                autoFocus
              />
              <p className="text-xs text-muted-foreground/60">{t('reset.minChars')}</p>
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? t('common.saving') : t('reset.submit')}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
