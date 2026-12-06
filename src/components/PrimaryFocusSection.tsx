import { useState, useCallback } from 'react';
import { Focus, Pencil, Check, X } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { usePrimaryFocus } from '@/hooks/usePrimaryFocus';
import { useLongPress } from '@/hooks/useLongPress';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';
import { useIsMobile } from '@/hooks/use-mobile';

interface PrimaryFocusSectionProps {
  onStartFocus?: () => void;
}

export function PrimaryFocusSection({ onStartFocus }: PrimaryFocusSectionProps) {
  const { focus, isLoading, setFocus, toggleCompleted } = usePrimaryFocus();
  const [inputValue, setInputValue] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const { t } = useLanguage();
  const isMobile = useIsMobile();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = inputValue.trim();
    if (text) {
      setFocus.mutate(text, {
        onSuccess: () => {
          setInputValue('');
          setIsEditing(false);
        },
      });
    }
  };

  const handleStartEdit = useCallback(() => {
    if (focus) {
      setInputValue(focus.task_text);
      setIsEditing(true);
    }
  }, [focus]);

  const handleCancelEdit = () => {
    setInputValue('');
    setIsEditing(false);
  };

  const longPressHandlers = useLongPress({
    onLongPress: handleStartEdit,
    duration: 500,
  });

  if (isLoading) {
    return (
      <Card className="border-primary/20 bg-primary/[0.03]">
        <CardContent className="py-6 px-5">
          <div className="h-8 bg-muted/30 rounded animate-pulse" />
        </CardContent>
      </Card>
    );
  }

  if (!focus) {
    return (
      <Card className="border-dashed border-primary/15 bg-primary/[0.02]">
        <CardContent className="py-2.5 md:py-5 px-3 md:px-6">
          <form onSubmit={handleSubmit} className="md:space-y-3.5">
            {/* Label hidden on mobile — the placeholder already says it */}
            <div className="hidden md:flex items-center gap-2 text-primary">
              <Focus size={15} strokeWidth={1.75} />
              <span className="text-[11px] font-bold uppercase tracking-[0.14em]">{t('focus.label')}</span>
            </div>
            <div className="flex items-center gap-2 md:gap-3">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={t(isMobile ? 'focus.placeholderShort' : 'focus.placeholder')}
                enterKeyHint="done"
                aria-label={t('focus.label')}
                className="flex-1 border-primary/15 bg-transparent text-base md:h-14 md:rounded-xl md:bg-card md:px-4 md:text-xl placeholder:text-muted-foreground/40 focus-visible:ring-primary/20"
                autoFocus
              />
              <Button type="submit" size="icon" className="shrink-0 md:h-14 md:w-14 md:rounded-xl" disabled={!inputValue.trim()} aria-label={t('common.save')}>
                <Check size={18} />
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    );
  }

  if (isEditing) {
    return (
      <Card className="border-primary/20 bg-primary/[0.03]">
        <CardContent className="py-3 px-4">
          <form onSubmit={handleSubmit} className="space-y-2">
            <div className="flex items-center gap-2 text-primary/60">
              <Focus size={14} />
              <span className="text-xs font-medium uppercase tracking-wide">{t('focus.label')}</span>
            </div>
            <div className="flex items-center gap-2">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                enterKeyHint="done"
                className="flex-1 border-primary/15 bg-transparent text-base focus-visible:ring-primary/20"
                autoFocus
              />
              <Button type="button" size="icon" variant="ghost" className="shrink-0" onClick={handleCancelEdit} aria-label={t('common.cancel')}>
                <X size={18} />
              </Button>
              <Button type="submit" size="icon" className="shrink-0" disabled={!inputValue.trim()} aria-label={t('common.save')}>
                <Check size={18} />
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="group border-primary/20 bg-primary/[0.03] transition-colors">
      <CardContent className="py-5 px-5 md:py-4 md:px-6">
        <div className="flex flex-col items-center text-center gap-3 md:hidden">
          <div className="flex items-center gap-2 text-primary/50">
            <Focus size={14} />
            <span className="text-xs font-medium uppercase tracking-wide">{t('focus.label')}</span>
          </div>

          <div className="relative w-full">
            <p
              className="text-xl font-semibold text-foreground break-words select-none cursor-default"
              {...longPressHandlers}
            >
              {focus.task_text}
            </p>
          </div>

          <Button
            onClick={onStartFocus}
            size="lg"
            className="font-bold tracking-wider text-sm px-8 mt-1 animate-breath hover:scale-[1.03] active:scale-[0.98] transition-transform duration-120"
          >
            {t('focus.button')}
          </Button>
        </div>

        <div className="hidden md:flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-primary">
            <Focus size={15} strokeWidth={1.75} />
            <span className="text-[11px] font-bold uppercase tracking-[0.14em]">{t('focus.label')}</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => toggleCompleted.mutate()}
              disabled={toggleCompleted.isPending}
              aria-pressed={focus.is_completed}
              aria-label={t('focus.markDone')}
              className={cn(
                'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-primary transition-colors',
                focus.is_completed ? 'bg-primary text-primary-foreground' : 'text-transparent hover:text-primary/40',
              )}
            >
              <Check size={16} />
            </button>
            <p
              className={cn(
                'flex-1 min-w-0 text-xl font-semibold leading-snug break-words cursor-default',
                focus.is_completed ? 'text-foreground/50 line-through' : 'text-foreground',
              )}
            >
              {focus.task_text}
            </p>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleStartEdit}
              aria-label={t('common.edit')}
              title={t('common.edit')}
              className="h-10 w-10 shrink-0 text-foreground/60 hover:text-foreground"
            >
              <Pencil size={16} />
            </Button>
            {!focus.is_completed && (
              <Button
                onClick={onStartFocus}
                className="h-10 shrink-0 rounded-full px-6 font-semibold tracking-wide text-sm animate-breath hover:scale-[1.03] active:scale-[0.98] transition-transform duration-120"
              >
                {t('focus.button')}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
