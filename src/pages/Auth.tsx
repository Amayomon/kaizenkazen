import { useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import ForgotPasswordModal from '@/components/ForgotPasswordModal';
import { toast } from 'sonner';
import { z } from 'zod';

const authSchema = z.object({
  email: z.string().email('Zadejte platný e-mail'),
  password: z.string().min(6, 'Heslo musí mít alespoň 6 znaků'),
});

const STOIC_QUOTES: { text: string; author: string }[] = [
  { text: 'Ztráty jsou jen zdánlivé. Vrací se, odkud přišly.', author: 'Marcus Aurelius' },
  { text: 'Nedělej nic, čeho bys litoval, pak tě nic nezraní.', author: 'Epiktétos' },
  { text: 'Nejlepší způsob odplaty je neoplácet špatné špatným.', author: 'Marcus Aurelius' },
  { text: 'Nikdo není svobodný, kdo nemá vládu sám nad sebou.', author: 'Epiktétos' },
  { text: 'Připrav se na těžké časy v době klidu.', author: 'Seneca' },
  { text: 'Je jen jedna cesta za štěstím, a to přestat se trápit nad tím, co je mimo naši moc.', author: 'Epiktétos' },
  { text: 'Člověk trpí více ve své mysli než ve skutečnosti.', author: 'Seneca' },
  { text: 'Dělej každý den něco, co tě posouvá dopředu.', author: 'Marcus Aurelius' },
  { text: 'Nevěř svým prvním dojmům — prověřuj je.', author: 'Marcus Aurelius' },
  { text: 'Zda-li se něco nezdolné zdá tobě, z toho není důvod, že je to nad lidskou možnost.', author: 'Marcus Aurelius' },
];

function getDayOfYear(d: Date): number {
  const start = new Date(d.getFullYear(), 0, 0);
  const diff = d.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export default function Auth() {
  const { user, loading, signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const quote = useMemo(() => {
    const idx = getDayOfYear(new Date()) % STOIC_QUOTES.length;
    return STOIC_QUOTES[idx];
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Načítání…</div>
      </div>
    );
  }
  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = authSchema.safeParse({ email, password });
    if (!validation.success) {
      toast.error(validation.error.errors[0].message);
      return;
    }
    setIsSubmitting(true);
    try {
      if (mode === 'signin') {
        const { error } = await signIn(email, password);
        if (error) {
          if (error.message.includes('Invalid login credentials')) {
            toast.error('Nesprávný e-mail nebo heslo');
          } else {
            toast.error(error.message);
          }
        }
      } else {
        const { error } = await signUp(email, password);
        if (error) {
          if (error.message.includes('already registered')) {
            toast.error('Tento e-mail je již zaregistrován. Zkuste se přihlásit.');
          } else {
            toast.error(error.message);
          }
        } else {
          toast.success('Účet vytvořen. Jste přihlášeni.');
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'border bg-background px-3 h-10 text-sm transition-colors ' +
    'border-[#d0cdc6] focus-visible:border-[#0F6E56] focus-visible:ring-0 focus-visible:ring-offset-0';
  const inputStyle = { borderRadius: '6px' } as React.CSSProperties;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-warm p-4">
      <div className="w-full max-w-md animate-scale-in">
        <div className="text-center mb-8">
          <h1 className="text-foreground font-medium text-4xl font-sans tracking-[0.25em]">
            K A I Z E Ň
          </h1>
          <p
            className="text-muted-foreground mt-3 lowercase"
            style={{ fontSize: '11px', letterSpacing: '2px' }}
          >
            — zlepšuj se každý den —
          </p>
        </div>

        {/* Daily stoic quote */}
        <figure
          className="mx-auto text-center mb-8"
          style={{ maxWidth: '480px' }}
        >
          <blockquote
            style={{
              fontFamily: 'Georgia, serif',
              fontSize: '16px',
              lineHeight: 1.7,
              color: 'hsl(30 15% 35%)',
            }}
          >
            „{quote.text}"
          </blockquote>
          <figcaption
            className="mt-3"
            style={{
              fontSize: '13px',
              letterSpacing: '1px',
              textTransform: 'uppercase',
              color: 'hsl(30 10% 50%)',
            }}
          >
            {quote.author}
          </figcaption>
        </figure>

        <div
          className="bg-card p-6"
          style={{ border: '1px solid #e8e5df', borderRadius: '8px', boxShadow: 'none' }}
        >
          {mode === 'signin' ? (
            <h2 className="text-lg font-medium mb-4">Vítej zpět</h2>
          ) : (
            <h2 className="text-lg font-medium mb-4">Vytvořit účet</h2>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="auth-email">E-mail</Label>
              <Input
                id="auth-email"
                type="email"
                placeholder="vy@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={inputClass}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="auth-password">Heslo</Label>
              <Input
                id="auth-password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className={inputClass}
              />
              {mode === 'signin' && (
                <button
                  type="button"
                  onClick={() => setForgotOpen(true)}
                  className="text-[11px] text-muted-foreground/50 hover:text-muted-foreground/80 transition-colors cursor-pointer bg-transparent border-none p-0 text-left"
                >
                  Zapomněli jste heslo?
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-10 text-primary-foreground transition-opacity disabled:opacity-50"
              style={{
                backgroundColor: '#0F6E56',
                borderRadius: '6px',
                fontSize: '14px',
                letterSpacing: '1px',
                fontWeight: 500,
              }}
            >
              {isSubmitting
                ? mode === 'signin'
                  ? 'Přihlašování…'
                  : 'Vytváření účtu…'
                : mode === 'signin'
                ? 'Přihlásit se'
                : 'Zaregistrovat se'}
            </button>

            <p className="text-center text-xs text-muted-foreground pt-2">
              {mode === 'signin' ? (
                <>
                  Nemáte účet?{' '}
                  <button
                    type="button"
                    onClick={() => setMode('signup')}
                    className="underline-offset-2 hover:underline text-foreground/70"
                  >
                    Zaregistrujte se
                  </button>
                </>
              ) : (
                <>
                  Máte účet?{' '}
                  <button
                    type="button"
                    onClick={() => setMode('signin')}
                    className="underline-offset-2 hover:underline text-foreground/70"
                  >
                    Přihlaste se
                  </button>
                </>
              )}
            </p>
          </form>
        </div>
      </div>
      <ForgotPasswordModal open={forgotOpen} onOpenChange={setForgotOpen} />
    </div>
  );
}
