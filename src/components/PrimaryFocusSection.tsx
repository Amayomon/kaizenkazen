import { useState } from 'react';
import { Focus, X, RefreshCw } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import { usePrimaryFocus } from '@/hooks/usePrimaryFocus';
import { ChangeFocusDialog } from '@/components/ChangeFocusDialog';

interface PrimaryFocusSectionProps {
  onStartFocus?: () => void;
}

export function PrimaryFocusSection({ onStartFocus }: PrimaryFocusSectionProps) {
  const { focus, isLoading, setFocus, deleteFocus } = usePrimaryFocus();
  const [inputValue, setInputValue] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [changeDialogOpen, setChangeDialogOpen] = useState(false);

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

  const handleStartEdit = () => {
    if (focus) {
      setInputValue(focus.task_text);
      setIsEditing(true);
    }
  };

  const handleCancelEdit = () => {
    setInputValue('');
    setIsEditing(false);
  };

  const handleChangeFocus = (taskText: string) => {
    setFocus.mutate(taskText);
  };

  if (isLoading) {
    return (
      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="py-6 px-5">
          <div className="h-8 bg-muted/30 rounded animate-pulse" />
        </CardContent>
      </Card>
    );
  }

  // No focus set - show input
  if (!focus) {
    return (
      <Card className="border-dashed border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
        <CardContent className="py-5 px-5">
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex items-center gap-2 text-primary/70">
              <Focus size={18} />
              <span className="text-sm font-medium">Dnešní hlavní úkol</span>
            </div>
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Co je dnes tvůj jediný nejdůležitější úkol?"
              className="border-primary/20 bg-transparent text-base placeholder:text-muted-foreground/50 focus-visible:ring-primary/30"
              autoFocus
            />
            <div className="flex gap-2 justify-end">
              <Button type="submit" size="sm" disabled={!inputValue.trim()}>
                Uložit
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    );
  }

  // Editing mode
  if (isEditing) {
    return (
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-transparent">
        <CardContent className="py-5 px-5">
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex items-center gap-2 text-primary/70">
              <Focus size={18} />
              <span className="text-sm font-medium">Dnešní hlavní úkol</span>
            </div>
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="border-primary/20 bg-transparent text-base focus-visible:ring-primary/30"
              autoFocus
            />
            <div className="flex gap-2 justify-end">
              <Button type="button" size="sm" variant="ghost" onClick={handleCancelEdit}>
                Zrušit
              </Button>
              <Button type="submit" size="sm" disabled={!inputValue.trim()}>
                Uložit
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    );
  }

  // Focus is set - display it with actions ("Altar of the day")
  return (
    <TooltipProvider>
      <Card className="border-primary/30 altar-bg altar-glow depth-3 transition-all">
        <CardContent className="py-6 px-5">
          {/* Mobile: vertical | Desktop: horizontal */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
            {/* Task text */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Focus size={14} className="text-primary/60" />
                <span className="text-xs font-medium text-primary/60 uppercase tracking-wide">
                  Hlavní úkol
                </span>
              </div>
              <button
                onClick={handleStartEdit}
                className="text-left text-xl font-semibold text-foreground w-full hover:text-primary transition-colors break-words md:truncate click-snap"
              >
                {focus.task_text}
              </button>
              <p className="text-xs text-muted-foreground/50 mt-1 italic">
                Tohle je dnes jediné, na čem záleží.
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 justify-end flex-shrink-0">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => setChangeDialogOpen(true)}
                    className="p-2 rounded-lg text-muted-foreground/50 hover:text-foreground hover:bg-muted/20 transition-colors click-snap"
                  >
                    <RefreshCw size={16} />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  <p>Změnit hlavní úkol</p>
                </TooltipContent>
              </Tooltip>

              <Button
                onClick={onStartFocus}
                size="lg"
                className="font-bold tracking-wider text-sm px-6 animate-breath hover:scale-[1.03] active:scale-[0.98] transition-transform duration-120"
              >
                FOCUS
              </Button>

              <button
                onClick={() => deleteFocus.mutate()}
                className="p-2 text-muted-foreground/40 hover:text-destructive transition-colors click-snap"
                title="Odstranit"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      <ChangeFocusDialog
        open={changeDialogOpen}
        onOpenChange={setChangeDialogOpen}
        onSelect={handleChangeFocus}
        currentTask={focus.task_text}
      />
    </TooltipProvider>
  );
}
