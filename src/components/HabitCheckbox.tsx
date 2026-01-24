import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HabitCheckboxProps {
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function HabitCheckbox({ checked, onChange, disabled, size = 'md' }: HabitCheckboxProps) {
  const sizeClasses = {
    sm: 'w-5 h-5',
    md: 'w-7 h-7',
    lg: 'w-9 h-9',
  };

  const iconSizes = {
    sm: 12,
    md: 16,
    lg: 20,
  };

  return (
    <button
      type="button"
      onClick={onChange}
      disabled={disabled}
      className={cn(
        'habit-checkbox',
        sizeClasses[size],
        checked && 'checked',
        disabled && 'opacity-50 cursor-not-allowed'
      )}
      aria-checked={checked}
      role="checkbox"
    >
      {checked && (
        <Check 
          size={iconSizes[size]} 
          className="text-primary-foreground" 
          strokeWidth={3}
        />
      )}
    </button>
  );
}
