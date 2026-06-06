import { useState, useRef, useEffect } from 'react';
import { MoreHorizontal, Pencil, Trash2, GripVertical } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';

interface EditableItemProps {
  id: string;
  name: string;
  onRename: (id: string, newName: string) => void;
  onDelete: (id: string) => void;
  onMoveUp?: (id: string) => void;
  onMoveDown?: (id: string) => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
}

export function EditableItem({
  id,
  name,
  onRename,
  onDelete,
  onMoveUp,
  onMoveDown,
  canMoveUp = false,
  canMoveDown = false,
  disabled = false,
  children,
}: EditableItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(name);
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { t } = useLanguage();

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = () => {
    const trimmed = editValue.trim();
    if (trimmed && trimmed !== name) {
      onRename(id, trimmed);
    } else {
      setEditValue(name);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setEditValue(name);
      setIsEditing(false);
    }
  };

  const handleStartEdit = () => {
    setEditValue(name);
    setIsEditing(true);
    setIsOpen(false);
  };

  const handleDelete = () => {
    onDelete(id);
    setIsOpen(false);
  };

  const handleMoveUp = () => {
    onMoveUp?.(id);
    setIsOpen(false);
  };

  const handleMoveDown = () => {
    onMoveDown?.(id);
    setIsOpen(false);
  };

  if (disabled) {
    return <>{children}</>;
  }

  return (
    <div className="group relative">
      {isEditing ? (
        <div className="flex items-center gap-2 p-2 rounded-md border border-primary/30 bg-card">
          <Input
            ref={inputRef}
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleSave}
            onKeyDown={handleKeyDown}
            className="h-7 text-sm"
          />
        </div>
      ) : (
        <div className="relative">
          {children}
          
          {/* Edit trigger - appears on hover */}
          <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
              <button
                className={cn(
                  'absolute right-1 top-1/2 -translate-y-1/2 p-1.5 rounded transition-all',
                  'opacity-0 group-hover:opacity-100',
                  'text-muted-foreground/50 hover:text-muted-foreground hover:bg-muted/50'
                )}
                onClick={(e) => e.stopPropagation()}
              >
                <MoreHorizontal size={14} />
              </button>
            </PopoverTrigger>
            <PopoverContent 
              className="w-36 p-1" 
              align="end" 
              sideOffset={4}
            >
              <div className="flex flex-col">
                <button
                  onClick={handleStartEdit}
                  className="flex items-center gap-2 px-2 py-1.5 text-sm text-left rounded hover:bg-muted transition-colors"
                >
                  <Pencil size={14} />
                  {t('common.rename')}
                </button>
                
                {(onMoveUp || onMoveDown) && (
                  <>
                    {canMoveUp && (
                      <button
                        onClick={handleMoveUp}
                        className="flex items-center gap-2 px-2 py-1.5 text-sm text-left rounded hover:bg-muted transition-colors"
                      >
                        <GripVertical size={14} />
                        {t('common.moveUp')}
                      </button>
                    )}
                    {canMoveDown && (
                      <button
                        onClick={handleMoveDown}
                        className="flex items-center gap-2 px-2 py-1.5 text-sm text-left rounded hover:bg-muted transition-colors"
                      >
                        <GripVertical size={14} />
                        {t('common.moveDown')}
                      </button>
                    )}
                  </>
                )}
                
                <button
                  onClick={handleDelete}
                  className="flex items-center gap-2 px-2 py-1.5 text-sm text-left rounded hover:bg-destructive/10 text-destructive transition-colors"
                >
                  <Trash2 size={14} />
                  {t('common.delete')}
                </button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      )}
    </div>
  );
}
