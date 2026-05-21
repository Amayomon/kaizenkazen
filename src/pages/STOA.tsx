import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { cs } from 'date-fns/locale';
import { Plus, Trash2, Search } from 'lucide-react';
import { useSTOA, STOATag } from '@/hooks/useSTOA';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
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

const TAG_LABELS: Record<STOATag, string> = {
  thought: 'myšlenka',
  quote: 'citát',
  question: 'otázka',
};

type FilterValue = 'all' | STOATag;

const FILTERS: { value: FilterValue; label: string }[] = [
  { value: 'all', label: 'Vše' },
  { value: 'quote', label: 'Citáty' },
  { value: 'thought', label: 'Myšlenky' },
  { value: 'question', label: 'Otázky' },
];

export default function STOA() {
  const { entries, isLoading, createEntry, updateEntry, deleteEntry } = useSTOA();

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
  }, [entries, search, filter]);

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
        <p className="text-muted-foreground">Načítání...</p>
      </div>
    );
  }

  const isCreating = !!creatingTag;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-light text-foreground tracking-wide">STOA</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Místo pro myšlenky, které stojí za to si zapamatovat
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
            Nový zápis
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
          placeholder="Hledat v zápisech..."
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
          <p className="text-xs text-muted-foreground/70">Co chceš zapsat?</p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(TAG_LABELS) as STOATag[]).map((t) => (
              <Button
                key={t}
                variant="outline"
                size="sm"
                className="border-border/40 hover:border-primary/50 hover:text-primary"
                onClick={() => {
                  setCreatingTag(t);
                  setShowTypePicker(false);
                }}
              >
                {TAG_LABELS[t]}
              </Button>
            ))}
            <Button variant="ghost" size="sm" onClick={resetCreate}>
              Zrušit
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
                ? 'Citát...'
                : creatingTag === 'question'
                ? 'Otázka, ke které se chceš vracet...'
                : 'Zapiš si myšlenku...'
            }
            className="min-h-[120px] bg-transparent border-border/30 focus:border-border resize-none"
            autoFocus
          />
          {creatingTag === 'quote' && (
            <Input
              value={newAuthor}
              onChange={(e) => setNewAuthor(e.target.value)}
              placeholder="Autor (volitelné)"
              className="bg-transparent border-border/30 focus:border-border"
            />
          )}

          <div className="flex items-center justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={resetCreate}>
              Zrušit
            </Button>
            <Button
              size="sm"
              onClick={handleCreate}
              disabled={!newContent.trim() || createEntry.isPending}
            >
              Uložit
            </Button>
          </div>
        </div>
      )}

      {/* Entries list */}
      <div className="space-y-1">
        {entries.length === 0 && !isCreating ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground/60 italic">Zatím žádné zápisky</p>
          </div>
        ) : filteredEntries.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground/55 italic py-10">
            Žádný záznam neodpovídá hledání.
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
                    {(Object.keys(TAG_LABELS) as STOATag[]).map((t) => {
                      const active = editTag === t;
                      return (
                        <button
                          key={t}
                          onClick={() => setEditTag(t)}
                          className={cn(
                            'text-[11px] px-2.5 py-0.5 rounded-full transition-colors',
                            active
                              ? 'bg-primary/15 text-primary'
                              : 'text-muted-foreground/60 hover:text-foreground hover:bg-muted/40',
                          )}
                        >
                          {TAG_LABELS[t]}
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
                      placeholder="Autor (volitelné)"
                      className="bg-transparent border-border/30 focus:border-border"
                    />
                  )}
                  <div className="flex items-center justify-end gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setEditingId(null)}>
                      Zrušit
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleUpdate(entry.id)}
                      disabled={!editContent.trim() || updateEntry.isPending}
                    >
                      Uložit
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
                          {format(new Date(entry.created_at), 'd. MMMM yyyy', { locale: cs })}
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
            <AlertDialogTitle>Smazat zápis?</AlertDialogTitle>
            <AlertDialogDescription>Tuto akci nelze vrátit zpět.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Zrušit</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Smazat</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
