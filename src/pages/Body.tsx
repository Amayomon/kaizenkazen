import { useState } from 'react';
import { useBody, BodyRoutine } from '@/hooks/useBody';
import { useLongPress } from '@/hooks/useLongPress';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Pencil, X, ChevronDown, ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import MilestonesSection from '@/components/MilestonesSection';
import { useLanguage } from '@/i18n/LanguageContext';

function RoutineAccordionItem({
  routine,
  isOpen,
  onToggle,
  onStartEdit,
}: {
  routine: BodyRoutine;
  isOpen: boolean;
  onToggle: () => void;
  onStartEdit: () => void;
}) {
  const { t } = useLanguage();
  const longPressHandlers = useLongPress({ onLongPress: onStartEdit, duration: 700 });

  return (
    <div className={cn(
      "group border-b border-border/20 last:border-b-0 transition-colors duration-300 ease-out",
      isOpen && "bg-muted/5"
    )}>
      {/* Collapsed header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-3 py-3.5 px-4 text-left hover:bg-muted/5 active:bg-muted/10 transition-colors duration-200"
        {...longPressHandlers}
      >
        <h3 className="text-sm font-semibold text-foreground truncate">{routine.title}</h3>
        <div className="flex items-center gap-2 shrink-0">
          {/* Desktop hover edit */}
          <span
            onClick={(e) => { e.stopPropagation(); onStartEdit(); }}
            className={cn(
              'hidden md:flex items-center gap-1',
              'px-2 py-0.5 rounded text-xs text-muted-foreground/0 group-hover:text-muted-foreground/60',
              'hover:text-foreground hover:bg-muted/30 transition-all duration-150 cursor-pointer'
            )}
          >
            <Pencil size={11} />
            {t('common.edit')}
          </span>
          <ChevronDown
            size={14}
            className={cn(
              'text-muted-foreground/40 transition-transform duration-300 ease-out',
              isOpen && 'rotate-180'
            )}
          />
        </div>
      </button>

      {/* Expanded content */}
      <div
        className={cn(
          'overflow-hidden transition-all duration-300 ease-out',
          isOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
        )}
      >
        <div className="px-4 pb-4 pt-0.5">
          {routine.exercises.length > 0 ? (
            <ul className="space-y-1">
              {routine.exercises.map((e) => (
                <li key={e.id} className="text-sm text-muted-foreground pl-2 border-l-2 border-border/30">
                  {e.name}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground/40">{t('body.noExercises')}</p>
          )}
        </div>
      </div>
    </div>
  );
}

function RoutineForm({
  initial,
  onSave,
  onCancel,
  onDelete,
}: {
  initial?: { title: string; exercises: string[] };
  onSave: (title: string, exercises: string[]) => void;
  onCancel: () => void;
  onDelete?: () => void;
}) {
  const { t } = useLanguage();
  const [title, setTitle] = useState(initial?.title ?? '');
  const [exercisesText, setExercisesText] = useState(initial?.exercises.join('\n') ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;
    const exercises = exercisesText.split('\n').map((l) => l.trim()).filter(Boolean);
    onSave(trimmedTitle, exercises);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">{t('body.routineName')}</label>
        <Input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('body.routineNamePh')} maxLength={80} />
      </div>
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">{t('body.exercises')}</label>
        <Textarea value={exercisesText} onChange={(e) => setExercisesText(e.target.value)} placeholder={t('body.exercisesPh')} rows={6} className="resize-none" />
      </div>
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm" disabled={!title.trim()}>{t('common.save')}</Button>
        <Button type="button" size="sm" variant="ghost" onClick={onCancel}>{t('common.cancel')}</Button>
        {onDelete && (
          <Button type="button" size="sm" variant="ghost" onClick={onDelete} className="ml-auto text-destructive hover:text-destructive">
            <X size={14} /> {t('common.delete')}
          </Button>
        )}
      </div>
    </form>
  );
}

type View = { kind: 'list' } | { kind: 'edit'; id: string } | { kind: 'create' };

export default function Body() {
  const { t } = useLanguage();
  const { routines, isLoading, createRoutine, updateRoutine, deleteRoutine } = useBody();
  const [view, setView] = useState<View>({ kind: 'list' });
  const [openId, setOpenId] = useState<string | null>(null);

  const editRoutine = view.kind === 'edit' ? routines.find((r) => r.id === view.id) : undefined;

  const handleToggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="py-4 md:py-6">
        <p className="text-xs md:text-[11px] italic text-muted-foreground/50 text-center leading-relaxed px-4 md:whitespace-nowrap">{t('body.quote')}</p>
      </div>

      {view.kind === 'list' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 items-start">
          <div className="space-y-3">
            <h2 className="text-xs uppercase tracking-wider text-muted-foreground/50 font-medium">{t('body.routines')}</h2>
            {isLoading ? (
              <p className="text-sm text-muted-foreground text-center py-8">{t('common.loading')}</p>
            ) : routines.length === 0 ? (
              <p className="text-sm text-muted-foreground/50 text-center py-8">{t('body.noRoutines')}</p>
            ) : (
              <div className="rounded-lg border border-border/30 bg-card/30 overflow-hidden">
                {routines.map((r) => (
                  <RoutineAccordionItem
                    key={r.id}
                    routine={r}
                    isOpen={openId === r.id}
                    onToggle={() => handleToggle(r.id)}
                    onStartEdit={() => setView({ kind: 'edit', id: r.id })}
                  />
                ))}
              </div>
            )}

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setView({ kind: 'create' })}
              className="w-full justify-start text-muted-foreground hover:text-foreground gap-2 mt-1"
            >
              <Plus size={16} />
              {t('body.addRoutine')}
            </Button>
          </div>

          <MilestonesSection />
        </div>
      )}

      {view.kind === 'edit' && editRoutine && (
        <div className="max-w-xl mx-auto space-y-4">
          <button onClick={() => setView({ kind: 'list' })} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft size={16} /> {t('common.back')}
          </button>
          <RoutineForm
            initial={{ title: editRoutine.title, exercises: editRoutine.exercises.map((e) => e.name) }}
            onSave={(title, exercises) => {
              updateRoutine.mutate({ id: editRoutine.id, title, exercises }, { onSuccess: () => setView({ kind: 'list' }) });
            }}
            onCancel={() => setView({ kind: 'list' })}
            onDelete={() => {
              deleteRoutine.mutate(editRoutine.id, { onSuccess: () => setView({ kind: 'list' }) });
            }}
          />
        </div>
      )}

      {view.kind === 'create' && (
        <div className="max-w-xl mx-auto space-y-4">
          <button onClick={() => setView({ kind: 'list' })} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft size={16} /> {t('common.back')}
          </button>
          <RoutineForm
            onSave={(title, exercises) => {
              createRoutine.mutate({ title, exercises }, { onSuccess: () => setView({ kind: 'list' }) });
            }}
            onCancel={() => setView({ kind: 'list' })}
          />
        </div>
      )}
    </div>
  );
}

