import { ReactNode, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Calendar, CalendarDays, Settings, LogOut, BookOpen, PersonStanding } from 'lucide-react';
import { formatHeaderDate, getToday } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/i18n/LanguageContext';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { HeaderSlotContext } from '@/hooks/useHeaderSlot';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const { signOut } = useAuth();
  const { t } = useLanguage();
  const [headerSlot, setHeaderSlot] = useState<HTMLDivElement | null>(null);
  const isToday = location.pathname === '/';

  const navItems = [
    { path: '/', label: t('nav.today'), icon: Calendar },
    { path: '/week', label: t('nav.week'), icon: CalendarDays },
    { path: '/stoa', label: t('nav.stoa'), icon: BookOpen },
    { path: '/body', label: t('nav.body'), icon: PersonStanding },
  ];

  return (
    <HeaderSlotContext.Provider value={headerSlot}>
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 glass border-b border-border">
        <div className="container flex items-center justify-between h-12 md:h-14 px-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-5xl md:text-5xl text-4xl">○</span>
            <span className="font-semibold text-foreground font-sans text-2xl md:text-2xl text-lg text-center px-0">​K A I Z E Ň</span>
          </Link>

          <span className="md:hidden text-sm text-muted-foreground/60 font-light tabular-nums">
            {formatHeaderDate(getToday())}
          </span>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map(({ path, label, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  location.pathname === path
                    ? 'nav-active'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                <Icon size={18} />
                {label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-1">
            <span className="text-sm text-muted-foreground/60 font-light tabular-nums mr-2">
              {formatHeaderDate(getToday())}
            </span>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  to="/settings"
                  className={cn(
                    'p-2 rounded-lg transition-colors',
                    location.pathname === '/settings'
                      ? 'text-foreground bg-muted'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  )}
                >
                  <Settings size={18} />
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom"><p>{t('nav.settings')}</p></TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={signOut}
                  className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  <LogOut size={18} />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom"><p>{t('nav.signOut')}</p></TooltipContent>
            </Tooltip>
          </div>
        </div>
        {/* Mobile-only slot for page controls (Today's phase switch) */}
        <div ref={setHeaderSlot} className="md:hidden container px-4 empty:hidden" />
      </header>

      <main className={cn('flex-1 container px-4 pb-24 md:py-6', isToday ? 'pt-3' : 'pt-6')}>
        {children}
      </main>

      <footer className="hidden md:block border-t border-border/30 py-4">
        <div className="container px-4 flex items-center justify-between">
          <span className="text-xs text-muted-foreground/50">{t('nav.footerCopyright')}</span>
          <Link to="/about" className="text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors">
            {t('nav.about')}
          </Link>
        </div>
      </footer>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 glass border-t border-border" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
        <div className="flex items-center justify-around h-16">
          {[...navItems, { path: '/settings', label: t('nav.settings'), icon: Settings }].map(({ path, label, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              className={cn(
                'flex flex-col items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors',
                location.pathname === path ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              <Icon size={20} />
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
    </HeaderSlotContext.Provider>
  );
}
