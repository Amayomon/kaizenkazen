import { cn } from '@/lib/utils';
import { subDays, format } from 'date-fns';
import { getToday } from '@/lib/dates';

interface HabitDayIndicatorsProps {
  habitId: string;
  isCompleted: (habitId: string, date: string) => boolean;
  onToggleToday: () => void;
}

export function HabitDayIndicators({ habitId, isCompleted, onToggleToday }: HabitDayIndicatorsProps) {
  const today = getToday();

  // Last 5 days: [4 days ago, 3 days ago, 2 days ago, yesterday, today]
  const days = Array.from({ length: 5 }, (_, i) => {
    const date = subDays(today, 4 - i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const isToday = i === 4;
    const completed = isCompleted(habitId, dateStr);
    return { dateStr, isToday, completed };
  });

  return (
    <div className="flex items-center gap-1.5">
      {days.map(({ dateStr, isToday, completed }) => (
        isToday ? (
          <button
            key={dateStr}
            onClick={onToggleToday}
            className={cn(
              'w-3.5 h-3.5 rounded-full transition-all duration-200 flex-shrink-0',
              'hover:scale-125 hover:shadow-sm',
              completed
                ? 'bg-primary/70'
                : 'bg-muted-foreground/15 hover:bg-muted-foreground/25'
            )}
            aria-label={completed ? 'Mark incomplete' : 'Mark complete'}
          />
        ) : (
          <span
            key={dateStr}
            className={cn(
              'w-2.5 h-2.5 rounded-full flex-shrink-0',
              completed
                ? 'bg-primary/50'
                : 'bg-muted-foreground/10'
            )}
          />
        )
      ))}
    </div>
  );
}
