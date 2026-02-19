import { useState } from 'react';
import { useBody, BodyRoutine } from '@/hooks/useBody';
import { useLongPress } from '@/hooks/useLongPress';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Pencil, X, ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

const QUOTE = '„Je hanba pro člověka zestárnout, aniž by viděl krásu a sílu, jíž je jeho tělo schopno."';

function RoutineCard({
  routine,
  onOpen,
  onStartEdit,
}: {
  routine: BodyRoutine;
  onOpen: () => void;
  onStartEdit: () => void;
}) {
  const longPressHandlers = useLongPress({ onLongPress: onStartEdit, duration: 700 });

  return (
    <Card
      className="group cursor-pointer border-border/40 bg-card/50 hover:bg-card/80 transition-colors"
      onClick={onOpen}
    >
      <CardContent className="py-4 px-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0" {...longPressHandlers}>
            <h3 className="text-sm font-semibold text-foreground">{routine.title}</h3>
            {routine.exercises.length > 0 && (
              <ul className="mt-2 space-y-0.5">
                {routine.exercises.slice(0, 4).map((e) => (
                  <li key={e.id} className="text-xs text-muted-foreground truncate">
                    {e.name}
                  </li>
                ))}
                {routine.exercises.length > 4 && (
                  <li className="text-xs text-muted-foreground/50">
                    +{routine.exercises.length - 4} dalších
                  </li>
                )}
              </ul>
            )}
          </div>
          {/* Desktop hover edit */}
          <button
            onClick={(e) => { e.stopPropagation(); onStartEdit(); }}
            className={cn(
              'hidden md:flex items-center gap-1 shrink-0',
              'px-2 py-1 rounded text-xs text-muted-foreground/0 group-hover:text-muted-foreground/60',
              'hover:text-foreground hover:bg-muted/30 transition-all duration-150'
            )}
          >
            <Pencil size={12} />
            <span>Upravit</span>
          </button>
        </div>
      </CardContent>
    </Card>
  );
}

function RoutineDetail({
  routine,
  onBack,
  onEdit,
}: {
  routine: BodyRoutine;
  onBack: () => void;
  onEdit: () => void;
}) {
  const longPressHandlers = useLongPress({ onLongPress: onEdit, duration: 700 });

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ChevronLeft size={16} />
        Zpět
      </button>
      <div className="group" {...longPressHandlers}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-foreground">{routine.title}</h2>
          <button
            onClick={onEdit}
            className={cn(
              'hidden md:flex items-center gap-1',
              'px-2 py-1 rounded text-xs text-muted-foreground/0 group-hover:text-muted-foreground/60',
              'hover:text-foreground hover:bg-muted/30 transition-all duration-150'
            )}
          >
            <Pencil size={12} />
            <span>Upravit</span>
          </button>
        </div>
        {routine.exercises.length > 0 ? (
          <ul className="mt-3 space-y-1.5">
            {routine.exercises.map((e) => (
              <li key={e.id} className="text-sm text-muted-foreground pl-2 border-l-2 border-border/30">
                {e.name}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground/50">Žádné cviky</p>
        )}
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
  const [title, setTitle] = useState(initial?.title ?? '');
  const [exercisesText, setExercisesText] = useState(initial?.exercises.join('\n') ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;
    const exercises = exercisesText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    onSave(trimmedTitle, exercises);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Název rutiny</label>
        <Input
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Např. Ranní rozcvička"
          maxLength={80}
        />
      </div>
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Cviky (každý na nový řádek)</label>
        <Textarea
          value={exercisesText}
          onChange={(e) => setExercisesText(e.target.value)}
          placeholder={"Kliky\nDřepy\nPlank"}
          rows={6}
          className="resize-none"
        />
      </div>
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm" disabled={!title.trim()}>
          Uložit
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
          Zrušit
        </Button>
        {onDelete && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={onDelete}
            className="ml-auto text-destructive hover:text-destructive"
          >
            <X size={14} />
            Smazat
          </Button>
        )}
      </div>
    </form>
  );
}

type View = { kind: 'list' } | { kind: 'detail'; id: string } | { kind: 'edit'; id: string } | { kind: 'create' };

export default function Body() {
  const { routines, isLoading, createRoutine, updateRoutine, deleteRoutine } = useBody();
  const [view, setView] = useState<View>({ kind: 'list' });

  const activeRoutine = view.kind === 'detail' || view.kind === 'edit'
    ? routines.find((r) => r.id === view.id)
    : undefined;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      {/* Quote */}
      <p className="text-sm italic text-muted-foreground/70 text-center leading-relaxed px-4">
        {QUOTE}
      </p>

      {view.kind === 'list' && (
        <div className="space-y-3">
          {isLoading ? (
            <p className="text-sm text-muted-foreground text-center py-8">Načítání…</p>
          ) : routines.length === 0 ? (
            <p className="text-sm text-muted-foreground/50 text-center py-8">Zatím žádné rutiny</p>
          ) : (
            routines.map((r) => (
              <RoutineCard
                key={r.id}
                routine={r}
                onOpen={() => setView({ kind: 'detail', id: r.id })}
                onStartEdit={() => setView({ kind: 'edit', id: r.id })}
              />
            ))
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setView({ kind: 'create' })}
            className="w-full justify-start text-muted-foreground hover:text-foreground gap-2"
          >
            <Plus size={16} />
            Přidat rutinu
          </Button>
        </div>
      )}

      {view.kind === 'detail' && activeRoutine && (
        <RoutineDetail
          routine={activeRoutine}
          onBack={() => setView({ kind: 'list' })}
          onEdit={() => setView({ kind: 'edit', id: activeRoutine.id })}
        />
      )}

      {view.kind === 'edit' && activeRoutine && (
        <div className="space-y-4">
          <button
            onClick={() => setView({ kind: 'detail', id: activeRoutine.id })}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ChevronLeft size={16} />
            Zpět
          </button>
          <RoutineForm
            initial={{ title: activeRoutine.title, exercises: activeRoutine.exercises.map((e) => e.name) }}
            onSave={(title, exercises) => {
              updateRoutine.mutate({ id: activeRoutine.id, title, exercises }, {
                onSuccess: () => setView({ kind: 'detail', id: activeRoutine.id }),
              });
            }}
            onCancel={() => setView({ kind: 'detail', id: activeRoutine.id })}
            onDelete={() => {
              deleteRoutine.mutate(activeRoutine.id, {
                onSuccess: () => setView({ kind: 'list' }),
              });
            }}
          />
        </div>
      )}

      {view.kind === 'create' && (
        <div className="space-y-4">
          <button
            onClick={() => setView({ kind: 'list' })}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ChevronLeft size={16} />
            Zpět
          </button>
          <RoutineForm
            onSave={(title, exercises) => {
              createRoutine.mutate({ title, exercises }, {
                onSuccess: () => setView({ kind: 'list' }),
              });
            }}
            onCancel={() => setView({ kind: 'list' })}
          />
        </div>
      )}
    </div>
  );
}
