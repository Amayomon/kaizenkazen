import { useState, useMemo } from 'react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from 'lucide-react';
import { getLast8Weeks, dateToString, isTodayDate, formatDateShort, WEEK_START } from '@/lib/dates';
import { startOfWeek } from 'date-fns';
import { cn } from '@/lib/utils';

interface HabitHeatmapProps {
  activeHabits: { id: string; name: string }[];
  getHabitLogs: (habitId: string) => string[];
}

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function HabitHeatmap({ activeHabits, getHabitLogs }: HabitHeatmapProps) {
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(null);

  const currentHabitId = selectedHabitId || (activeHabits.length > 0 ? activeHabits[0].id : null);
  const currentHabit = activeHabits.find(h => h.id === currentHabitId);
  const habitLogs = currentHabitId ? getHabitLogs(currentHabitId) : [];

  const { weeks, stats } = useMemo(() => {
    const days = getLast8Weeks();
    const logsSet = new Set(habitLogs);

    const dayData = days.map(date => {
      const dateStr = dateToString(date);
      return {
        date,
        dateStr,
        isCompleted: logsSet.has(dateStr),
      };
    });

    // Group into weeks
    const weeks: (typeof dayData[0] | null)[][] = [];
    let currentWeek: (typeof dayData[0] | null)[] = [];
    let lastWeekStart: string | null = null;

    dayData.forEach((day) => {
      const ws = dateToString(startOfWeek(day.date, { weekStartsOn: WEEK_START }));
      if (lastWeekStart !== ws) {
        if (currentWeek.length > 0) {
          while (currentWeek.length < 7) currentWeek.unshift(null);
          weeks.push(currentWeek);
        }
        currentWeek = [day];
        lastWeekStart = ws;
      } else {
        currentWeek.push(day);
      }
    });
    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) currentWeek.push(null);
      weeks.push(currentWeek);
    }

    const completedDays = dayData.filter(d => d.isCompleted).length;
    return { weeks, stats: { completedDays, totalDays: dayData.length } };
  }, [habitLogs]);

  if (activeHabits.length === 0) return null;

  return (
    <Card className="bg-muted/30 border-muted">
      <CardHeader className="pb-1 pt-3 px-4">
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Calendar size={14} />
          <Select
            value={currentHabitId || ''}
            onValueChange={setSelectedHabitId}
          >
            <SelectTrigger className="h-7 w-auto min-w-[120px] max-w-[200px] bg-transparent border-none shadow-none text-sm font-medium text-muted-foreground px-1 gap-1">
              <SelectValue placeholder="Select habit" />
            </SelectTrigger>
            <SelectContent>
              {activeHabits.map(habit => (
                <SelectItem key={habit.id} value={habit.id}>
                  {habit.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="text-xs font-normal ml-auto">
            {stats.completedDays}/{stats.totalDays} days
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-3 pt-1">
        <TooltipProvider delayDuration={100}>
          <div className="flex gap-0.5">
            {/* Day labels */}
            <div className="flex flex-col gap-0.5 mr-1">
              {DAY_LABELS.map((label, i) => (
                <div
                  key={i}
                  className="w-3 h-4 flex items-center justify-center text-[10px] text-muted-foreground"
                >
                  {label}
                </div>
              ))}
            </div>

            {/* Weeks grid */}
            <div className="flex gap-0.5 flex-1 justify-end">
              {weeks.map((week, weekIndex) => (
                <div key={weekIndex} className="flex flex-col gap-0.5">
                  {week.map((day, dayIndex) => {
                    if (!day) {
                      return (
                        <div
                          key={dayIndex}
                          className="w-4 h-4 rounded-[2px] bg-transparent"
                        />
                      );
                    }

                    const isToday = isTodayDate(day.date);

                    return (
                      <Tooltip key={day.dateStr}>
                        <TooltipTrigger asChild>
                          <div
                            className={cn(
                              'w-4 h-4 rounded-[2px] transition-all cursor-default',
                              day.isCompleted ? 'bg-primary' : 'bg-muted',
                              isToday && 'ring-1 ring-primary ring-offset-1 ring-offset-background',
                              'hover:opacity-80'
                            )}
                            aria-label={`${formatDateShort(day.date)}: ${day.isCompleted ? 'Completed' : 'Not completed'}`}
                          />
                        </TooltipTrigger>
                        <TooltipContent side="top" className="text-xs">
                          <p className="font-medium">{formatDateShort(day.date)}</p>
                          <p className="text-muted-foreground">
                            {day.isCompleted ? 'Completed' : 'Not completed'}
                            {isToday && ' (Today)'}
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="flex items-center justify-end gap-1.5 mt-2 text-[10px] text-muted-foreground">
            <div className="flex items-center gap-1">
              <div className="w-2.5 h-2.5 rounded-[2px] bg-muted" />
              <span>Not completed</span>
            </div>
            <div className="flex items-center gap-1 ml-2">
              <div className="w-2.5 h-2.5 rounded-[2px] bg-primary" />
              <span>Completed</span>
            </div>
          </div>
        </TooltipProvider>
      </CardContent>
    </Card>
  );
}
