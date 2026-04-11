import { useState } from 'react';
import { useMilestones, Milestone } from '@/hooks/useMilestones';
import { useLongPress } from '@/hooks/useLongPress';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, ChevronLeft, Pencil, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

type View = { kind: 'list' } | { kind: 'create' } | { kind: 'edit'; id: string };

function MilestoneItem({
  milestone,
  onStartEdit,
}: {
  milestone: Milestone;
  onStartEdit: () => void;
}) {
  const longPressHandlers = useLongPress({ onLongPress: onStartEdit, duration: 700 });

  return (
    <div
      className="group py-2.5 px-1 border-b border-border/15 last:border-b-0"
      {...longPressHandlers}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-foreground">{milestone.title}</p>
          <p className="text-[11px] text-muted-foreground/50 mt-0.5">
            {format(new Date(milestone.achieved_at), 'd. M. yyyy')}
          </p>
          {milestone.note && (
            <p className="text-xs text-muted-foreground/60 mt-0.5 truncate">{milestone.note}</p>
          )}
        </div>
        <span
          onClick={(e) => { e.stopPropagation(); onStartEdit(); }}
          className={cn(
            'hidden md:flex items-center gap-1 shrink-0',
            'px-2 py-0.5 rounded text-xs text-muted-foreground/0 group-hover:text-muted-foreground/60',
            'hover:text-foreground hover:bg-muted/30 transition-all duration-150 cursor-pointer'
          )}
        >
          <Pencil size={11} />
          Upravit
        </span>
      </div>
    </div>
  );
}

function MilestoneForm({
  initial,
  onSave,
  onCancel,
  onDelete,
}: {
  initial?: { title: string; achieved_at: string; note: string };
  onSave: (title: string, achieved_at: string, note: string) => void;
  onCancel: () => void;
  onDelete?: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [date, setDate] = useState(initial?.achieved_at ?? new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState(initial?.note ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave(title.trim(), date, note.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Název</label>
        <Input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Např. Muscle up na kruzích" maxLength={100} />
      </div>
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Datum</label>
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Poznámka (volitelná)</label>
        <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Krátká poznámka…" maxLength={120} />
      </div>
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm" disabled={!title.trim()}>Uložit</Button>
        <Button type="button" size="sm" variant="ghost" onClick={onCancel}>Zrušit</Button>
        {onDelete && (
          <Button type="button" size="sm" variant="ghost" onClick={onDelete} className="ml-auto text-destructive hover:text-destructive">
            <X size={14} /> Smazat
          </Button>
        )}
      </div>
    </form>
  );
}

export default function MilestonesSection() {
  const { milestones, isLoading, createMilestone, updateMilestone, deleteMilestone } = useMilestones();
  const [view, setView] = useState<View>({ kind: 'list' });

  const editItem = view.kind === 'edit' ? milestones.find((m) => m.id === view.id) : undefined;

  return (
    <div className="space-y-3">
      <h2 className="text-xs uppercase tracking-wider text-muted-foreground/50 font-medium">Milníky</h2>

      {view.kind === 'list' && (
        <div>
          {isLoading ? (
            <p className="text-sm text-muted-foreground text-center py-4">Načítání…</p>
          ) : milestones.length === 0 ? (
            <p className="text-sm text-muted-foreground/40 text-center py-4">Zatím žádné milníky</p>
          ) : (
            <div>
              {milestones.map((m) => (
                <MilestoneItem
                  key={m.id}
                  milestone={m}
                  onStartEdit={() => setView({ kind: 'edit', id: m.id })}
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
            Přidat milník
          </Button>
        </div>
      )}

      {view.kind === 'edit' && editItem && (
        <div className="space-y-3">
          <button onClick={() => setView({ kind: 'list' })} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft size={16} /> Zpět
          </button>
          <MilestoneForm
            initial={{ title: editItem.title, achieved_at: editItem.achieved_at, note: editItem.note ?? '' }}
            onSave={(title, achieved_at, note) => {
              updateMilestone.mutate({ id: editItem.id, title, achieved_at, note: note || null }, { onSuccess: () => setView({ kind: 'list' }) });
            }}
            onCancel={() => setView({ kind: 'list' })}
            onDelete={() => deleteMilestone.mutate(editItem.id, { onSuccess: () => setView({ kind: 'list' }) })}
          />
        </div>
      )}

      {view.kind === 'create' && (
        <div className="space-y-3">
          <button onClick={() => setView({ kind: 'list' })} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft size={16} /> Zpět
          </button>
          <MilestoneForm
            onSave={(title, achieved_at, note) => {
              createMilestone.mutate({ title, achieved_at, note: note || undefined }, { onSuccess: () => setView({ kind: 'list' }) });
            }}
            onCancel={() => setView({ kind: 'list' })}
          />
        </div>
      )}
    </div>
  );
}
