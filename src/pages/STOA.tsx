import { useMemo, useState } from 'react';
import { Plus, Trash2, Search } from 'lucide-react';
import { useSTOA, STOATag } from '@/hooks/useSTOA';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { formatLocaleDate } from '@/lib/dates';
import { useLanguage } from '@/i18n/LanguageContext';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

type FilterValue = 'all' | STOATag;

export default function STOA() {
  const { t } = useLanguage();
  const { entries, isLoading, createEntry, updateEntry, deleteEntry } = useSTOA();

  const TAG_LABELS: Record<STOATag, string> = {
    thought: t('stoa.tag.thought'),
    quote: t('stoa.tag.quote'),
    question: t('stoa.tag.question'),
  };

  const FILTERS: { value: FilterValue; label: string }[] = [
    { value: 'all', label: t('stoa.filter.all') },
    { value: 'quote', label: t('stoa.filter.quotes') },
    { value: 'thought', label: t('stoa.filter.thoughts') },
    { value: 'question', label: t('stoa.filter.questions') },
  ];

  // Search + filter
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterValue>('all');

  // Creation flow — step 1 pick type, step 2 fill form
  const [creatingTag, setCreatingTag] = useState<STOATag | null>(null);
  const [showTypePicker, setShowTypePicker] = useState(false);
  const [newContent, setNewContent] = useState('');
  const [newAuthor, setNewAuthor] = useState('');

  // Inline edit
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [editAuthor, setEditAuthor] = useState('');
  const [editTag, setEditTag] = useState<STOATag>('thought');

  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((e) => {
      if (filter !== 'all' && e.tag !== filter) return false;
      if (!q) return true;
      const tagLabel = e.tag ? TAG_LABELS[e.tag] : '';
      return (
        e.content.toLowerCase().includes(q) ||
        (e.author || '').toLowerCase().includes(q) ||
        tagLabel.toLowerCase().includes(q)
      );
    });
  }, [entries, search, filter, TAG_LABELS]);

  const resetCreate = () => {
    setCreatingTag(null);
    setShowTypePicker(false);
    setNewContent('');
    setNewAuthor('');
  };

  const handleCreate = async () => {
    if (!newContent.trim() || !creatingTag) return;
    await createEntry.mutateAsync({
      content: newContent.trim(),
      tag: creatingTag,
      author: creatingTag === 'quote' ? newAuthor.trim() || null : null,
    });
    resetCreate();
  };

  const startEditing = (entry: { id: string; content: string; tag: STOATag | null; author?: string | null }) => {
    setEditingId(entry.id);
    setEditContent(entry.content);
    setEditAuthor(entry.author || '');
    setEditTag((entry.tag as STOATag) || 'thought');
  };

  const handleUpdate = async (id: string) => {
    if (!editContent.trim()) return;
    await updateEntry.mutateAsync({
      id,
      content: editContent.trim(),
      tag: editTag,
      author: editTag === 'quote' ? editAuthor.trim() || null : null,
    });
    setEditingId(null);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await deleteEntry.mutateAsync(deleteId);
    setDeleteId(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">{t('common.loading')}</p>
      </div>
    );
  }

  const isCreating = !!creatingTag;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-light text-foreground tracking-wide">{t('stoa.title')}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {t('stoa.subtitle')}
          </p>
        </div>

        {!isCreating && !showTypePicker && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowTypePicker(true)}
            className="text-muted-foreground hover:text-foreground"
          >
            <Plus size={18} className="mr-1" />
            {t('stoa.new')}
          </Button>
        )}
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/40"
        />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('stoa.search')}
          className="pl-9 bg-transparent border-border/30 focus-visible:border-border h-9"
        />
      </div>

      {/* Filter pills */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {FILTERS.map((f) => {
          const active = filter === f.value;
          return (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                'text-xs px-3 py-1 rounded-full transition-colors',
                active
                  ? 'bg-primary/15 text-primary'
                  : 'text-muted-foreground/60 hover:text-foreground hover:bg-muted/40',
              )}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Type picker — step 1 of new entry */}
      {showTypePicker && (
        <div className="py-5 border-y border-border/30 space-y-3">
          <p className="text-xs text-muted-foreground/70">{t('stoa.chooseType')}</p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(TAG_LABELS) as STOATag[]).map((tg) => (
              <Button
                key={tg}
                variant="outline"
                size="sm"
                className="border-border/40 hover:border-primary/50 hover:text-primary"
                onClick={() => {
                  setCreatingTag(tg);
                  setShowTypePicker(false);
                }}
              >
                {TAG_LABELS[tg]}
              </Button>
            ))}
            <Button variant="ghost" size="sm" onClick={resetCreate}>
              {t('common.cancel')}
            </Button>
          </div>
        </div>
      )}

      {/* New entry form — step 2 */}
      {isCreating && (
        <div className="space-y-3 py-5 border-y border-border/30">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-primary/15 text-primary px-2.5 py-0.5 text-[11px]">
              {TAG_LABELS[creatingTag!]}
            </span>
          </div>
          <Textarea
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder={
              creatingTag === 'quote'
                ? t('stoa.placeholder.quote')
                : creatingTag === 'question'
                ? t('stoa.placeholder.question')
                : t('stoa.placeholder.thought')
            }
            className="min-h-[120px] bg-transparent border-border/30 focus:border-border resize-none"
            autoFocus
          />
          {creatingTag === 'quote' && (
            <Input
              value={newAuthor}
              onChange={(e) => setNewAuthor(e.target.value)}
              placeholder={t('stoa.authorPlaceholder')}
              className="bg-transparent border-border/30 focus:border-border"
            />
          )}

          <div className="flex items-center justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={resetCreate}>
              {t('common.cancel')}
            </Button>
            <Button
              size="sm"
              onClick={handleCreate}
              disabled={!newContent.trim() || createEntry.isPending}
            >
              {t('common.save')}
            </Button>
          </div>
        </div>
      )}

      {/* Entries list */}
      <div className="space-y-1">
        {entries.length === 0 && !isCreating ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground/60 italic">{t('stoa.empty')}</p>
          </div>
        ) : filteredEntries.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground/55 italic py-10">
            {t('stoa.noMatch')}
          </p>
        ) : (
          filteredEntries.map((entry) => (
            <div
              key={entry.id}
              className="group py-5 border-b border-border/20 last:border-0"
            >
              {editingId === entry.id ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(Object.keys(TAG_LABELS) as STOATag[]).map((tg) => {
                      const active = editTag === tg;
                      return (
                        <button
                          key={tg}
                          onClick={() => setEditTag(tg)}
                          className={cn(
                            'text-[11px] px-2.5 py-0.5 rounded-full transition-colors',
                            active
                              ? 'bg-primary/15 text-primary'
                              : 'text-muted-foreground/60 hover:text-foreground hover:bg-muted/40',
                          )}
                        >
                          {TAG_LABELS[tg]}
                        </button>
                      );
                    })}
                  </div>
                  <Textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="min-h-[120px] bg-transparent border-border/30 focus:border-border resize-none"
                    autoFocus
                  />
                  {editTag === 'quote' && (
                    <Input
                      value={editAuthor}
                      onChange={(e) => setEditAuthor(e.target.value)}
                      placeholder={t('stoa.authorPlaceholder')}
                      className="bg-transparent border-border/30 focus:border-border"
                    />
                  )}
                  <div className="flex items-center justify-end gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setEditingId(null)}>
                      {t('common.cancel')}
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleUpdate(entry.id)}
                      disabled={!editContent.trim() || updateEntry.isPending}
                    >
                      {t('common.save')}
                    </Button>
                  </div>
                </div>
              ) : (
                <div
                  className="cursor-pointer md:hover:bg-muted/5 md:transition-colors md:duration-200 rounded -mx-3 px-3 -my-2 py-2"
                  onClick={() => startEditing(entry)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="border-l border-border/20 pl-3">
                        <p className="text-foreground/80 whitespace-pre-wrap leading-relaxed">
                          {entry.content}
                        </p>
                        {entry.tag === 'quote' && entry.author && (
                          <p className="text-xs text-muted-foreground/40 mt-2 text-right italic">
                            — {entry.author}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5 mt-2.5 pl-3">
                        <span className="text-[10px] text-muted-foreground/40">
                          {formatLocaleDate(new Date(entry.created_at), { day: 'numeric', month: 'long', year: 'numeric' })}
                        </span>
                        {entry.tag && (
                          <span className="inline-flex items-center rounded-full bg-muted/40 px-2 py-0.5 text-[10px] text-muted-foreground/65 lowercase tracking-wide">
                            {TAG_LABELS[entry.tag]}
                          </span>
                        )}
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground/40 hover:text-destructive h-8 w-8"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteId(entry.id);
                      }}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('stoa.deleteTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('stoa.deleteDesc')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>{t('common.delete')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
