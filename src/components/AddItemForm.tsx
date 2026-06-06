import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';

interface AddItemFormProps {
  placeholder: string;
  onAdd: (name: string) => void;
  disabled?: boolean;
  maxLength?: number;
  className?: string;
}

export function AddItemForm({ 
  placeholder, 
  onAdd, 
  disabled, 
  maxLength = 50,
  className 
}: AddItemFormProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const { t } = useLanguage();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed) {
      onAdd(trimmed);
      setName('');
      setIsAdding(false);
    }
  };

  const handleCancel = () => {
    setName('');
    setIsAdding(false);
  };

  if (!isAdding) {
    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsAdding(true)}
        disabled={disabled}
        className={cn(
          'w-full justify-start text-muted-foreground hover:text-foreground gap-2',
          disabled && 'opacity-50',
          className
        )}
      >
        <Plus size={16} />
        {placeholder}
      </Button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={cn('flex gap-2', className)}>
      <Input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        className="flex-1"
        onKeyDown={(e) => {
          if (e.key === 'Escape') handleCancel();
        }}
      />
      <Button type="submit" size="sm" disabled={!name.trim()}>
        {t('common.add')}
      </Button>
      <Button type="button" size="sm" variant="ghost" onClick={handleCancel}>
        {t('common.cancel')}
      </Button>
    </form>
  );
}
