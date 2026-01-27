import { useState, useEffect, useCallback } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface WeeklyReflectionProps {
  label: string;
  placeholder: string;
  value: string | null;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function WeeklyReflection({
  label,
  placeholder,
  value,
  onChange,
  disabled = false,
}: WeeklyReflectionProps) {
  const [localValue, setLocalValue] = useState(value || '');

  useEffect(() => {
    setLocalValue(value || '');
  }, [value]);

  const handleBlur = useCallback(() => {
    if (localValue !== (value || '')) {
      onChange(localValue);
    }
  }, [localValue, value, onChange]);

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground">
        {label}
      </label>
      <Textarea
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        onBlur={handleBlur}
        placeholder={placeholder}
        disabled={disabled}
        className={cn(
          'min-h-[80px] resize-none bg-card/50 border-border/50',
          'text-sm placeholder:text-muted-foreground/50',
          'focus-visible:ring-1 focus-visible:ring-primary/30',
          disabled && 'opacity-60 cursor-not-allowed'
        )}
        maxLength={500}
      />
    </div>
  );
}
