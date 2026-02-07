import { useState } from 'react';
import { Focus, X, Check, Play, RefreshCw } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { usePrimaryFocus } from '@/hooks/usePrimaryFocus';
import { cn } from '@/lib/utils';
import { ChangeFocusDialog } from '@/components/ChangeFocusDialog';

interface PrimaryFocusSectionProps {
  onStartFocus?: () => void;
}

export function PrimaryFocusSection({ onStartFocus }: PrimaryFocusSectionProps) {
  const { focus, isLoading, setFocus, toggleCompleted, deleteFocus } = usePrimaryFocus();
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
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-primary/70">
                <Focus size={18} />
                <span className="text-sm font-medium">Dnešní hlavní úkol</span>
              </div>
              <button
                type="button"
                onClick={handleCancelEdit}
                className="p-1 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X size={16} />
              </button>
            </div>
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="border-primary/20 bg-transparent text-base focus-visible:ring-primary/30"
              autoFocus
            />
          </form>
        </CardContent>
      </Card>
    );
  }

  // Focus is set - display it with actions
  return (
    <>
      <Card 
        className={cn(
          "border-primary/30 bg-gradient-to-br from-primary/10 to-primary/5 transition-all",
          focus.is_completed && "opacity-75"
        )}
      >
        <CardContent className="py-5 px-5">
          <div className="flex items-center gap-4">
            {/* Checkbox */}
            <button
              onClick={() => toggleCompleted.mutate()}
              className={cn(
                "w-8 h-8 rounded-lg border-2 flex items-center justify-center transition-all flex-shrink-0",
                focus.is_completed
                  ? "bg-primary border-primary text-primary-foreground"
                  : "border-primary/40 hover:border-primary hover:bg-primary/10"
              )}
            >
              {focus.is_completed && <Check size={18} strokeWidth={3} />}
            </button>

            {/* Task text + actions */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Focus size={14} className="text-primary/60" />
                <span className="text-xs font-medium text-primary/60 uppercase tracking-wide">
                  Hlavní úkol
                </span>
              </div>
              <button
                onClick={handleStartEdit}
                className={cn(
                  "text-left text-lg font-semibold text-foreground w-full truncate hover:text-primary transition-colors",
                  focus.is_completed && "line-through text-muted-foreground"
                )}
              >
                {focus.task_text}
              </button>

              {/* Action buttons */}
              {!focus.is_completed && (
                <div className="flex items-center gap-3 mt-3">
                  <button
                    onClick={onStartFocus}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                      "bg-primary text-primary-foreground hover:bg-primary/90"
                    )}
                  >
                    <Play size={12} fill="currentColor" />
                    Soustředit se
                  </button>
                  <button
                    onClick={() => setChangeDialogOpen(true)}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                      "text-muted-foreground hover:text-foreground hover:bg-muted/20"
                    )}
                  >
                    <RefreshCw size={12} />
                    Změnit
                  </button>
                </div>
              )}
            </div>

            {/* Delete button */}
            <button
              onClick={() => deleteFocus.mutate()}
              className="p-2 text-muted-foreground/40 hover:text-destructive transition-colors flex-shrink-0"
              title="Odstranit"
            >
              <X size={16} />
            </button>
          </div>
        </CardContent>
      </Card>

      <ChangeFocusDialog
        open={changeDialogOpen}
        onOpenChange={setChangeDialogOpen}
        onSelect={handleChangeFocus}
        currentTask={focus.task_text}
      />
    </>
  );
}
