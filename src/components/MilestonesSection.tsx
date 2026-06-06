import { useState } from 'react';
import { useMilestones, Milestone } from '@/hooks/useMilestones';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';
import { formatLocaleDate } from '@/lib/dates';

type ModalState =
  | { kind: 'closed' }
  | { kind: 'create' }
  | { kind: 'edit'; milestone: Milestone };

function MilestoneRow({
  milestone,
  isLast,
  onEdit,
  editAriaLabel,
}: {
  milestone: Milestone;
  isLast: boolean;
  onEdit: () => void;
  editAriaLabel: string;
}) {
  return (
    <div className="group relative pl-8 pb-6 last:pb-0">
      {!isLast && (
        <span aria-hidden className="absolute left-[6px] top-2 bottom-0 w-px bg-border/40" />
      )}
      <span
        aria-hidden
        className={cn(
          'absolute rounded-full transition-colors',
          milestone.major
            ? 'left-0 top-1.5 w-[14px] h-[14px] bg-primary'
            : 'left-[2px] top-2 w-[10px] h-[10px] border border-muted-foreground/50 bg-background'
        )}
      />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className={cn('text-sm leading-snug', milestone.major ? 'font-medium text-foreground' : 'text-foreground/90')}>
            {milestone.title}
          </p>
          <p className="text-[11px] text-muted-foreground/60 mt-0.5">
            {formatLocaleDate(milestone.achieved_at, { day: 'numeric', month: 'numeric', year: 'numeric' })}
          </p>
          {milestone.note && (
            <p className="text-xs text-muted-foreground/70 mt-1 italic">{milestone.note}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onEdit}
          aria-label={editAriaLabel}
          className="hidden md:flex shrink-0 p-1 rounded text-muted-foreground/0 group-hover:text-muted-foreground/60 hover:text-foreground hover:bg-muted/30 transition-all"
        >
          <Pencil size={12} />
        </button>
      </div>
    </div>
  );
}

function MilestoneModal({
  state,
  onClose,
  onSave,
  onDelete,
}: {
  state: ModalState;
  onClose: () => void;
  onSave: (data: { title: string; achieved_at: string; note: string; major: boolean }) => void;
  onDelete?: () => void;
}) {
  const { t } = useLanguage();
  const initial = state.kind === 'edit' ? state.milestone : undefined;
  const [title, setTitle] = useState(initial?.title ?? '');
  const [date, setDate] = useState(initial?.achieved_at ?? new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState(initial?.note ?? '');
  const [major, setMajor] = useState(initial?.major ?? true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({ title: title.trim(), achieved_at: date, note: note.trim(), major });
  };

  return (
    <Dialog open={state.kind !== 'closed'} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle className="text-base font-medium">
            {state.kind === 'edit' ? t('milestones.editTitle') : t('milestones.newTitle')}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">{t('milestones.name')}</label>
            <Input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('milestones.namePh')} maxLength={100} />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">{t('milestones.date')}</label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">{t('milestones.note')}</label>
            <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder={t('milestones.notePh')} maxLength={140} />
          </div>
          <div className="flex items-center justify-between pt-1">
            <div>
              <p className="text-sm">{t('milestones.major')}</p>
              <p className="text-[11px] text-muted-foreground/60">{t('milestones.majorDesc')}</p>
            </div>
            <Switch checked={major} onCheckedChange={setMajor} />
          </div>
          <DialogFooter className="flex !justify-between sm:!justify-between items-center pt-2">
            {onDelete ? (
              <Button type="button" variant="ghost" size="sm" onClick={onDelete} className="text-destructive hover:text-destructive gap-1">
                <Trash2 size={14} /> {t('common.delete')}
              </Button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={onClose}>{t('common.cancel')}</Button>
              <Button type="submit" size="sm" disabled={!title.trim()}>{t('common.save')}</Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function MilestonesSection() {
  const { milestones, isLoading, createMilestone, updateMilestone, deleteMilestone } = useMilestones();
  const [modal, setModal] = useState<ModalState>({ kind: 'closed' });
  const { t } = useLanguage();

  const closeModal = () => setModal({ kind: 'closed' });

  return (
    <div className="space-y-4">
      <h2 className="text-xs uppercase tracking-wider text-muted-foreground/50 font-medium">
        {t('body.milestones')}
      </h2>

      {isLoading ? (
        <p className="text-sm text-muted-foreground text-center py-4">{t('common.loading')}</p>
      ) : milestones.length === 0 ? (
        <p className="text-sm text-muted-foreground/40 py-4">{t('milestones.empty')}</p>
      ) : (
        <div>
          {milestones.map((m, i) => (
            <MilestoneRow
              key={m.id}
              milestone={m}
              isLast={i === milestones.length - 1}
              onEdit={() => setModal({ kind: 'edit', milestone: m })}
              editAriaLabel={t('milestones.editAria')}
            />
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => setModal({ kind: 'create' })}
        className="flex items-center gap-2 text-sm text-muted-foreground/70 hover:text-foreground transition-colors pl-8"
      >
        <Plus size={14} />
        {t('milestones.add')}
      </button>

      <MilestoneModal
        key={modal.kind === 'edit' ? modal.milestone.id : modal.kind}
        state={modal}
        onClose={closeModal}
        onSave={(data) => {
          if (modal.kind === 'edit') {
            updateMilestone.mutate(
              { id: modal.milestone.id, title: data.title, achieved_at: data.achieved_at, note: data.note || null, major: data.major },
              { onSuccess: closeModal }
            );
          } else if (modal.kind === 'create') {
            createMilestone.mutate(
              { title: data.title, achieved_at: data.achieved_at, note: data.note || undefined, major: data.major },
              { onSuccess: closeModal }
            );
          }
        }}
        onDelete={
          modal.kind === 'edit'
            ? () => deleteMilestone.mutate(modal.milestone.id, { onSuccess: closeModal })
            : undefined
        }
      />
    </div>
  );
}
