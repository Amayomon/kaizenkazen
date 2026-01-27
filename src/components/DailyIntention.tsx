import { useState, useEffect, useRef } from 'react';
import { useDailyIntention } from '@/hooks/useDailyIntention';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export function DailyIntention() {
  const { intention, isLoading, saveIntention } = useDailyIntention();
  const [localValue, setLocalValue] = useState(intention);
  const [isFocused, setIsFocused] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout>();

  // Sync local value when intention loads
  useEffect(() => {
    if (!isLoading) {
      setLocalValue(intention);
    }
  }, [intention, isLoading]);

  const handleChange = (value: string) => {
    setLocalValue(value);
    
    // Debounce save
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      saveIntention.mutate(value);
    }, 500);
  };

  const handleBlur = () => {
    setIsFocused(false);
    // Save immediately on blur
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    saveIntention.mutate(localValue);
  };

  return (
    <div className="space-y-1">
      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
        Dnešní záměr
      </label>
      <Input
        type="text"
        value={localValue}
        onChange={(e) => handleChange(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={handleBlur}
        placeholder="Co je dnes nejdůležitější?"
        maxLength={120}
        className={cn(
          'bg-transparent border-0 border-b border-border/50 rounded-none px-0 h-8',
          'text-sm text-muted-foreground placeholder:text-muted-foreground/50',
          'focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-primary/50',
          'transition-colors'
        )}
        disabled={isLoading}
      />
    </div>
  );
}
