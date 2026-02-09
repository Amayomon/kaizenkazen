import { cn } from '@/lib/utils';
import { subDays, format } from 'date-fns';
import { getToday } from '@/lib/dates';

interface HabitDayIndicatorsProps {
  habitId: string;
  isCompleted: (habitId: string, date: string) => boolean;
  todayFillProgress?: number;
}

export function HabitDayIndicators({ habitId, isCompleted, todayFillProgress = 0 }: HabitDayIndicatorsProps) {
  const today = getToday();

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
          <div
            key={dateStr}
            className="relative flex items-center justify-center flex-shrink-0"
          >
            {/* Halo effect */}
            <span
              className={cn(
                'absolute w-6 h-6 rounded-full',
                completed
                  ? 'bg-primary/10'
                  : 'bg-muted-foreground/5'
              )}
            />
            {/* Today dot - larger */}
            <span
              className={cn(
                'relative w-4 h-4 rounded-full transition-colors duration-200 overflow-hidden',
                completed
                  ? 'bg-primary/70'
                  : 'bg-muted-foreground/15'
              )}
            >
              {/* Fill animation during long press */}
              {!completed && todayFillProgress > 0 && (
                <span
                  className="absolute inset-0 bg-primary/50 rounded-full origin-bottom transition-none"
                  style={{
                    transform: `scaleY(${todayFillProgress})`,
                  }}
                />
              )}
            </span>
          </div>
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
