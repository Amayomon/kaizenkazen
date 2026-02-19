import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Settings, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { IconDnes, IconTyden, IconStoa, IconTelo, IconPredplatne } from '@/components/icons/KaizenIcons';

interface LayoutProps {
  children: ReactNode;
}

const navItems = [
  { path: '/', label: 'Dnes', icon: IconDnes },
  { path: '/week', label: 'Týden', icon: IconTyden },
  { path: '/stoa', label: 'STOA', icon: IconStoa },
  { path: '/body', label: 'Tělo', icon: IconTelo },
  { path: '/subscriptions', label: 'Předplatné', icon: IconPredplatne },
];

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const { signOut } = useAuth();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-border">
        <div className="container flex items-center justify-between h-14 px-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-5xl md:text-5xl text-4xl">○</span>
            <span className="font-semibold text-foreground font-sans text-2xl md:text-2xl text-lg text-center px-0">​K A I Z E Ň</span>
          </Link>

          {/* Desktop Nav */}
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

          {/* Settings + Sign out icons */}
          <div className="hidden md:flex items-center gap-1">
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
              <TooltipContent side="bottom"><p>Nastavení</p></TooltipContent>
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
              <TooltipContent side="bottom"><p>Odhlásit</p></TooltipContent>
            </Tooltip>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container px-4 py-6 pb-24 md:pb-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="hidden md:block border-t border-border/30 py-4">
        <div className="container px-4 flex items-center justify-between">
          <span className="text-xs text-muted-foreground/50">© 2026 KAIZEŇ</span>
          <Link to="/about" className="text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors">
            O KAIZEŇ
          </Link>
        </div>
      </footer>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 glass border-t border-border" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
        <div className="flex items-center justify-around h-16">
          {[...navItems, { path: '/settings', label: 'Nastavení', icon: Settings }].map(({ path, label, icon: Icon }) => (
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
  );
}
