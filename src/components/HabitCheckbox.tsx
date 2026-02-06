import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HabitCheckboxProps {
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'filled' | 'outline';
}

export function HabitCheckbox({ 
  checked, 
  onChange, 
  disabled, 
  size = 'md',
  variant = 'filled'
}: HabitCheckboxProps) {
  const sizeClasses = {
    sm: 'w-5 h-5',
    md: 'w-6 h-6',
    lg: 'w-7 h-7',
  };

  const iconSizes = {
    sm: 12,
    md: 14,
    lg: 16,
  };

  // Filled variant: solid background when checked
  // Outline variant: only border, subtle fill when checked
  const variantClasses = {
    filled: cn(
      'rounded-md border-2 transition-all',
      checked
        ? 'bg-primary border-primary'
        : 'border-primary/40 hover:border-primary hover:bg-primary/10'
    ),
    outline: cn(
      'rounded-full border transition-all',
      checked
        ? 'border-muted-foreground/40 bg-muted/50'
        : 'border-muted-foreground/30 hover:border-muted-foreground/50'
    ),
  };

  return (
    <button
      type="button"
      onClick={onChange}
      disabled={disabled}
      className={cn(
        'flex items-center justify-center flex-shrink-0',
        sizeClasses[size],
        variantClasses[variant],
        disabled && 'opacity-50 cursor-not-allowed'
      )}
      aria-checked={checked}
      role="checkbox"
    >
      {checked && (
        <Check 
          size={iconSizes[size]} 
          className={cn(
            variant === 'filled' ? 'text-primary-foreground' : 'text-muted-foreground'
          )}
          strokeWidth={variant === 'filled' ? 3 : 2}
        />
      )}
    </button>
  );
}
