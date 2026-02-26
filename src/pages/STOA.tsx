import { useState } from 'react';
import { format } from 'date-fns';
import { cs } from 'date-fns/locale';
import { Plus, Trash2 } from 'lucide-react';
import { useSTOA, STOATag } from '@/hooks/useSTOA';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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

function TagSelect({ value, onChange }: { value: STOATag | 'none'; onChange: (v: STOATag | 'none') => void }) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as STOATag | 'none')}>
      <SelectTrigger className="w-[140px] bg-transparent border-border/30">
        <SelectValue placeholder="Typ (volitelné)" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="none">bez typu</SelectItem>
        <SelectItem value="thought">myšlenka</SelectItem>
        <SelectItem value="quote">citát</SelectItem>
        <SelectItem value="question">otázka</SelectItem>
      </SelectContent>
    </Select>
  );
}

export default function STOA() {
  const { entries, isLoading, createEntry, updateEntry, deleteEntry } = useSTOA();
  const [isCreating, setIsCreating] = useState(false);
  const [newContent, setNewContent] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [newTag, setNewTag] = useState<STOATag | 'none'>('none');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [editAuthor, setEditAuthor] = useState('');
  const [editTag, setEditTag] = useState<STOATag | 'none'>('none');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleCreate = async () => {
    if (!newContent.trim()) return;
    
    await createEntry.mutateAsync({
      content: newContent.trim(),
      tag: newTag === 'none' ? null : newTag,
      author: newAuthor.trim() || null,
    });
    
    setNewContent('');
    setNewAuthor('');
    setNewTag('none');
    setIsCreating(false);
  };

  const handleUpdate = async (id: string) => {
    if (!editContent.trim()) return;
    
    await updateEntry.mutateAsync({
      id,
      content: editContent.trim(),
      tag: editTag === 'none' ? null : editTag,
      author: editAuthor.trim() || null,
    });
    
    setEditingId(null);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await deleteEntry.mutateAsync(deleteId);
    setDeleteId(null);
  };

  const startEditing = (entry: { id: string; content: string; tag: STOATag | null; author?: string | null }) => {
    setEditingId(entry.id);
    setEditContent(entry.content);
    setEditAuthor(entry.author || '');
    setEditTag(entry.tag || 'none');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Načítání...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-light text-foreground tracking-wide">STOA</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Místo pro myšlenky, které stojí za to si zapamatovat
          </p>
        </div>
        
        {!isCreating && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCreating(true)}
            className="text-muted-foreground hover:text-foreground"
          >
            <Plus size={18} className="mr-1" />
            Nový zápis
          </Button>
        )}
      </div>

      {/* New Entry Form */}
      {isCreating && (
        <div className="space-y-3 py-6 border-b border-border/30">
          <Textarea
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="Zapiš si myšlenku..."
            className="min-h-[120px] bg-transparent border-border/30 focus:border-border resize-none"
            autoFocus
          />
          <Input
            value={newAuthor}
            onChange={(e) => setNewAuthor(e.target.value)}
            placeholder="Autor (volitelné)"
            className="bg-transparent border-border/30 focus:border-border"
          />
          
          <div className="flex items-center justify-between">
            <TagSelect value={newTag} onChange={setNewTag} />
            
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsCreating(false);
                  setNewContent('');
                  setNewAuthor('');
                  setNewTag('none');
                }}
              >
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
        </div>
      )}

      {/* Entries List */}
      <div className="space-y-1">
        {entries.length === 0 && !isCreating ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground/60 italic">
              Zatím žádné zápisky
            </p>
          </div>
        ) : (
          entries.map((entry) => (
            <div
              key={entry.id}
              className="group py-5 border-b border-border/20 last:border-0"
            >
              {editingId === entry.id ? (
                <div className="space-y-3">
                  <Textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="min-h-[120px] bg-transparent border-border/30 focus:border-border resize-none"
                    autoFocus
                  />
                  <Input
                    value={editAuthor}
                    onChange={(e) => setEditAuthor(e.target.value)}
                    placeholder="Autor (volitelné)"
                    className="bg-transparent border-border/30 focus:border-border"
                  />
                  
                  <div className="flex items-center justify-between">
                    <TagSelect value={editTag} onChange={setEditTag} />
                    
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingId(null)}
                      >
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
                </div>
              ) : (
                <div
                  className="cursor-pointer md:hover:bg-muted/5 md:transition-colors md:duration-200 rounded -mx-3 px-3 -my-2 py-2"
                  onClick={() => startEditing(entry)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      {/* Vertical accent + content */}
                      <div className="border-l border-border/20 pl-3">
                        <p className="text-foreground/80 whitespace-pre-wrap leading-relaxed">
                          {entry.content}
                        </p>
                        {(entry as any).author && (
                          <p className="text-xs text-muted-foreground/40 mt-2 text-right italic">
                            {(entry as any).author}
                          </p>
                        )}
                      </div>
                      
                      {/* Metadata — small and de-emphasized */}
                      <div className="flex items-center gap-2.5 mt-2.5 pl-3">
                        <span className="text-[10px] text-muted-foreground/35">
                          {format(new Date(entry.created_at), 'd. MMMM yyyy', { locale: cs })}
                        </span>
                        {entry.tag && (
                          <span className="text-[10px] text-muted-foreground/30 italic">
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

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Smazat zápis?</AlertDialogTitle>
            <AlertDialogDescription>
              Tuto akci nelze vrátit zpět.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Zrušit</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>
              Smazat
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
