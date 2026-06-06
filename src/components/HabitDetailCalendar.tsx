import { useState, useMemo } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, subMonths, addMonths, isFuture, isToday } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useHabits } from '@/hooks/useHabits';
import { useLanguage } from '@/i18n/LanguageContext';
import { formatLocaleDate, getShortWeekdayLabels } from '@/lib/dates';

interface HabitDetailCalendarProps {
  habitId: string;
  habitName: string;
  onClose: () => void;
}

export function HabitDetailCalendar({ habitId, habitName, onClose }: HabitDetailCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const { getHabitLogs, toggleHabitLog } = useHabits();
  const { t, language } = useLanguage();
  const DAY_LABELS = useMemo(() => getShortWeekdayLabels().map(d => d.slice(0, 2)), [language]);

  const completedDates = useMemo(() => {
    return new Set(getHabitLogs(habitId));
  }, [habitId, getHabitLogs]);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const startDayOfWeek = (getDay(monthStart) + 6) % 7;
  const blanks = Array.from({ length: startDayOfWeek });

  const handleToggle = (date: Date) => {
    if (isFuture(date)) return;
    const dateStr = format(date, 'yyyy-MM-dd');
    toggleHabitLog.mutate({ habitId, date: dateStr });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-foreground">{habitName}</h3>
        <button onClick={onClose} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
          {t('cal.close')}
        </button>
      </div>

      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setCurrentMonth(m => subMonths(m, 1))}>
          <ChevronLeft size={14} />
        </Button>
        <span className="text-sm text-muted-foreground capitalize">
          {formatLocaleDate(currentMonth, { month: 'long', year: 'numeric' })}
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => setCurrentMonth(m => addMonths(m, 1))}
          disabled={isFuture(startOfMonth(addMonths(currentMonth, 1)))}
        >
          <ChevronRight size={14} />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {DAY_LABELS.map(d => (
          <div key={d} className="text-center text-[10px] text-muted-foreground/50 pb-1">{d}</div>
        ))}
        {blanks.map((_, i) => (
          <div key={`blank-${i}`} />
        ))}
        {days.map(day => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const completed = completedDates.has(dateStr);
          const future = isFuture(day);
          const todayDate = isToday(day);

          return (
            <button
              key={dateStr}
              onClick={() => handleToggle(day)}
              disabled={future}
              className={cn(
                'aspect-square rounded-md flex items-center justify-center text-[11px] transition-colors',
                future && 'opacity-20 cursor-not-allowed',
                !future && !completed && 'hover:bg-muted/20 text-muted-foreground/60',
                completed && 'bg-primary/40 text-primary-foreground/80',
                todayDate && !completed && 'ring-1 ring-primary/30',
              )}
            >
              {format(day, 'd')}
            </button>
          );
        })}
      </div>

      <p className="text-[10px] text-muted-foreground/40 text-center">
        {t('cal.hint')}
      </p>
    </div>
  );
}
